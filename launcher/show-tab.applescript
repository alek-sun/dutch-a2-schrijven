-- Reloads the open tab of the app in Chrome and brings it to the front. Answers "none" if there is no such tab.
on run {site}
	tell application "Google Chrome"
		repeat with w in windows
			set n to 0
			repeat with t in tabs of w
				set n to n + 1
				if URL of t starts with site then
					reload t
					set active tab index of w to n
					set minimized of w to false
					-- Last: `w` points at another window once the order changes.
					set index of w to 1
					activate
					return "shown"
				end if
			end repeat
		end repeat
	end tell
	return "none"
end run
