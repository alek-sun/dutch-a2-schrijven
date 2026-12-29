// Every Russian string of the interface has an English one, and no English string is left over.
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8');
globalThis.window = {}; (0, eval)(read('en-ui'));
const { UI } = globalThis.window.EN, src = ['core', 'lang', 'ui', 'explain', 'voice', 'progress', 'practice', 'vocab', 'compose', 'transfer', 'steps', 'app'].map(read).join('\n').replace(/^\s*\/\/.*/gm, '');
// T('…') and the strings that reach T() through a constant.
const used = new Set([/\bT\('((?:[^'\\\n]|\\.)*)'/g, /(?:name: |const [A-Z_]+ = )'([^'\n]*[а-яё][^'\n]*)'/gi].flatMap(re => [...src.matchAll(re)].map(m => m[1])));
// Tagged templates: T`… ${value} …` has the key '… {} …'.
for (let i = 0; (i = src.indexOf('T`', i)) >= 0; i += 2) {
  let key = '', j = i + 2;
  for (; src[j] !== '`'; j++) {
    if (src[j] !== '$' || src[j + 1] !== '{') { key += src[j]; continue; }
    for (let depth = 1, k = j + 2; depth; k++) { if (src[k] === '{') depth++; if (src[k] === '}') depth--; j = k; }
    key += '{}';
  }
  used.add(key);
}
const chk = (title, bad) => { console.log(bad.length ? 'FAIL' : 'ok  ', title, bad.length ? JSON.stringify(bad) : ''); if (bad.length) process.exitCode = 1; };
chk('every string is translated', [...used].filter(k => !(k in UI)));
chk('no translation is left over', Object.keys(UI).filter(k => !used.has(k) && !src.includes(`'${k}'`)));
