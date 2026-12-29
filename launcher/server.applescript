-- One click restarts the local server and shows the app in the browser. Build with launcher/build.sh.
-- The app must stay in the project folder (the Dock is fine): it starts server.py that lies next to it.
property siteURL : "http://localhost:8771/"

on run
	set root to do shell script "dirname " & quoted form of (POSIX path of (path to me))
	stopServer(root)
	if serverState() is not "off" then
		display alert "Порт 8771 занят другой программой" message "Закройте её и попробуйте ещё раз." as critical
		return
	end if
	startServer(root)
	repeat 40 times
		if serverState() is "ours" then
			openSite(root)
			return
		end if
		delay 0.25
	end repeat
	display alert "Сервер не запустился" message "Проверьте, что приложение лежит в папке проекта, что установлен Python 3 и что приложению разрешён доступ к папке проекта." as critical
end run

-- "ours": our server answers, "busy": something else holds the port, "off": the port is free
on serverState()
	return do shell script "if /usr/bin/curl -sf -m 2 " & siteURL & "api/attempts >/dev/null; then echo ours; elif /usr/sbin/lsof -tiTCP:8771 -sTCP:LISTEN >/dev/null; then echo busy; else echo off; fi"
end serverState

-- Apps opened from Finder get a short PATH, so the usual places of python3 and claude are added.
on startServer(root)
	do shell script "export PATH=$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/Library/Frameworks/Python.framework/Versions/Current/bin:$PATH; cd " & quoted form of root & " && [ -f server.py ] || exit 0; nohup python3 server.py >/dev/null 2>&1 &"
end startServer

-- Stops our server, also one that hangs, and waits up to 5 seconds until the port is free.
on stopServer(root)
	set ours to (serverState() is "ours") as text
	do shell script "for p in $(/usr/sbin/lsof -tiTCP:8771 -sTCP:LISTEN); do /bin/ps -o command= -p $p | /usr/bin/grep -q 'server.py' || continue; [ " & ours & " = true ] || [ \"$(/usr/sbin/lsof -a -p $p -d cwd -Fn | /usr/bin/sed -n 's/^n//p')\" = " & quoted form of root & " ] || continue; kill $p; for i in $(/usr/bin/seq 50); do kill -0 $p 2>/dev/null || break; sleep 0.1; done; done; true"
end stopServer

-- An open tab is used again. Without one, or without the permission to control Chrome, a new tab opens.
on openSite(root)
	do shell script "if /usr/bin/pgrep -xq 'Google Chrome' && [ \"$(/usr/bin/osascript " & quoted form of (root & "/launcher/show-tab.applescript") & " " & siteURL & " 2>/dev/null)\" = shown ]; then exit 0; fi; /usr/bin/open -a 'Google Chrome' " & siteURL & " || /usr/bin/open " & siteURL
end openSite
