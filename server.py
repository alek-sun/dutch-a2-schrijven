#!/usr/bin/env python3
"""Local server: serves the app, checks texts with Claude Code, keeps the history in data/history.json."""
import json, mimetypes, os, re, select, shutil, socket, subprocess, sys, tempfile, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get('SCHRIJVEN_PORT', 8771))
HISTORY = Path(os.environ.get('SCHRIJVEN_DATA', ROOT / 'data')) / 'history.json'
MODEL = os.environ.get('SCHRIJVEN_MODEL', 'sonnet')
HOSTS = {f'localhost:{PORT}', f'127.0.0.1:{PORT}'}
TIMEOUT = 120
MAX_BODY = 100_000
lock = threading.Lock()


class Failure(Exception):
    """An error with a code that js/core.js turns into a message."""


def load():
    # A broken file must raise: treating it as empty would overwrite the history.
    return json.loads(HISTORY.read_text('utf-8')) if HISTORY.exists() else {}


def change(edit):
    with lock:
        rows = load()
        edit(rows)
        HISTORY.parent.mkdir(parents=True, exist_ok=True)
        tmp = HISTORY.with_suffix('.tmp')
        tmp.write_text(json.dumps(rows, ensure_ascii=False, indent=1), 'utf-8')
        os.replace(tmp, HISTORY)


def ask_claude(prompt, is_gone):
    cli = shutil.which('claude') or shutil.which('claude', path=Path.home() / '.local/bin')
    if not cli:
        raise Failure('no_cli')
    cmd = [cli, '-p', '--model', MODEL, '--safe-mode', '--tools', '', '--strict-mcp-config', '--no-session-persistence',
           '--output-format', 'json', '--system-prompt', 'You mark Dutch writing practice. Reply with one JSON object and nothing else.']
    # Variables of a surrounding Claude session would change how the CLI signs in.
    env = {k: v for k, v in os.environ.items() if k == 'CLAUDE_CONFIG_DIR' or not k.startswith(('CLAUDE', 'ANTHROPIC'))}
    with tempfile.TemporaryFile() as given, tempfile.TemporaryFile() as out:
        given.write(prompt.encode())
        given.seek(0)
        proc = subprocess.Popen(cmd, stdin=given, stdout=out, stderr=subprocess.DEVNULL, env=env, cwd=tempfile.gettempdir())
        end = time.monotonic() + TIMEOUT
        try:
            while proc.poll() is None:
                if is_gone():
                    raise Failure('cancelled')
                if time.monotonic() > end:
                    raise Failure('timeout')
                time.sleep(.1)
        finally:
            if proc.poll() is None:
                proc.kill()
                proc.wait()
        out.seek(0)
        return read_reply(out.read().decode('utf-8', 'replace'))


def read_reply(raw):
    try:
        reply = json.loads(raw)
        text = str(reply.get('result') or '')
    except (ValueError, AttributeError):
        raise Failure('failed')
    if reply.get('is_error'):
        print('Claude Code:', text[:300], file=sys.stderr)
        if re.search(r'log ?in|authenticat|api key', text, re.I) or reply.get('api_error_status') in (401, 403):
            raise Failure('cli_login')
        if re.search(r'usage limit|hit your .*limit|limit reached', text, re.I):
            raise Failure('usage_limit')
        if re.search(r'limit', text, re.I) or reply.get('api_error_status') == 429:
            raise Failure('rate_limited')
        raise Failure('failed')
    try:
        return json.loads(text[text.index('{'):text.rindex('}') + 1])
    except ValueError:
        raise Failure('invalid_json')


class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def send(self, status, body, kind='application/json; charset=utf-8', extra=()):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        for name, value in extra:
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def refuse(self, status, code):
        self.close_connection = True  # the body may be unread
        self.send(status, {'code': code})

    def is_gone(self):
        ready, _, _ = select.select([self.connection], [], [], 0)
        try:
            return bool(ready) and not self.connection.recv(1, socket.MSG_PEEK)
        except OSError:
            return True

    def allowed(self):
        # Host stops DNS rebinding, Origin stops requests from other sites.
        host = self.headers.get('Host', '')
        origin = self.headers.get('Origin')
        return host in HOSTS and (origin == f'http://{host}' or (origin is None and self.command == 'GET'))

    def handle_api(self, path):
        size = int(self.headers.get('Content-Length') or 0)
        if size > MAX_BODY:
            return self.refuse(413, 'failed')
        body = json.loads(self.rfile.read(size)) if size else None
        row = re.fullmatch(r'/api/attempts/([a-z0-9]{1,40})', path)
        if (self.command, path) == ('GET', '/api/attempts'):
            with lock:
                return self.send(200, list(load().values()))
        if (self.command, path) == ('POST', '/api/check') and isinstance(body, dict) and isinstance(body.get('prompt'), str):
            return self.send(200, ask_claude(body['prompt'], self.is_gone))
        if self.command == 'PUT' and row and isinstance(body, dict) and body.get('id') == row[1]:
            change(lambda rows: rows.update({row[1]: body}))
            return self.send(200, {})
        if self.command == 'DELETE' and row:
            change(lambda rows: rows.pop(row[1], None))
            return self.send(200, {})
        self.refuse(404, 'failed')

    def handle_file(self, path):
        # Only the app itself is served, never .git or data.
        if path == '/':
            path = '/index.html'
        if not re.fullmatch(r'/index\.html|/(css|js)/[\w-]+\.(css|js)|/audio/\w+\.mp3', path) or not (ROOT / path[1:]).is_file():
            return self.send(404, b'Not found', 'text/plain')
        body = (ROOT / path[1:]).read_bytes()
        if not path.endswith('.mp3'):
            return self.send(200, body, (mimetypes.guess_type(path)[0] or 'text/plain') + '; charset=utf-8')
        # One recording is asked for as a range of its file.
        part = re.fullmatch(r'bytes=(\d{1,9})-(\d{1,9})', self.headers.get('Range', ''))
        first, last = (int(part[1]), min(int(part[2]), len(body) - 1)) if part else (0, -1)
        if first > last:
            return self.send(200, body, 'audio/mpeg')
        self.send(206, body[first:last + 1], 'audio/mpeg', [('Content-Range', f'bytes {first}-{last}/{len(body)}')])

    def handle_any(self):
        path = unquote(urlsplit(self.path).path)
        try:
            if not self.allowed():
                self.refuse(403, 'failed')
            elif path.startswith('/api/'):
                self.handle_api(path)
            elif self.command == 'GET':
                self.handle_file(path)
            else:
                self.refuse(405, 'failed')
        except Failure as e:
            if str(e) == 'cancelled':
                self.close_connection = True
            else:
                self.send(502, {'code': str(e)})
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True
        except Exception as e:
            print(f'{self.command} {path}: {e!r}', file=sys.stderr)
            self.refuse(500, 'failed')

    do_GET = do_POST = do_PUT = do_DELETE = handle_any

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 128  # with the default of 5, two tabs opened at once lose requests


if __name__ == '__main__':
    try:
        server = Server(('127.0.0.1', PORT), Handler)
    except OSError as e:
        sys.exit(f'Port {PORT} is not available: {e.strerror}')
    print(f'http://localhost:{PORT}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
