set projectPath to "/Users/jo/Documents/New project"
set launchCommand to "cd " & quoted form of projectPath & " && ./scripts/start-bero.sh"

tell application "Terminal" to activate
tell application "Terminal" to do script launchCommand

delay 2

open location "http://localhost:3001"
