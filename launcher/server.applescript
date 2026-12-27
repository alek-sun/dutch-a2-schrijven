-- One-click local server. Build with launcher/build.sh.
-- The app must stay in the project folder (the Dock is fine): it starts server.py that lies next to it.
property siteURL : "http://localhost:8771/"

on run
	set root to do shell script "dirname " & quoted form of (POSIX path of (path to me))
	set state to serverState()
	if state is "ours" then
		set answer to button returned of (display dialog "Сервер уже работает." buttons {"Остановить", "Закрыть", "Открыть"} default button "Открыть" with title "Письмо А2")
		if answer is "Открыть" then openSite()
		if answer is "Остановить" then stopServer()
		return
	end if
	if state is "busy" then
		display alert "Порт 8771 занят другой программой" message "Закройте её и попробуйте ещё раз." as critical
		return
	end if
	startServer(root)
	repeat 40 times
		if serverState() is "ours" then
			openSite()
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

on stopServer()
	do shell script "for p in $(/usr/sbin/lsof -tiTCP:8771 -sTCP:LISTEN); do /bin/ps -o command= -p $p | /usr/bin/grep -q 'server.py' && kill $p; done; true"
end stopServer

on openSite()
	do shell script "/usr/bin/open -a 'Google Chrome' " & siteURL & " || /usr/bin/open " & siteURL
end openSite
