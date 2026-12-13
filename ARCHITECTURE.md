# PortPilot architecture

The sandboxed renderer calls two preload methods. The main process reads netstat output through a fixed PowerShell script, joins process information once per PID and coalesces concurrent reads. The renderer receives immutable snapshot values. It cannot supply arbitrary shell commands. A native confirmation identifies the process before another snapshot verifies its listener identity. A final start-time check reduces PID reuse risk.

## Why include start time in the listener identity?

Windows may recycle a PID between refreshes. Comparing start time helps reject a stale action. Ending the process still affects every listener it owns. The monitor does not elevate privileges.

## Verification exercise

Start a disposable local server. Check its PID against the Windows process list. Cancel the termination dialog and confirm the server remains reachable. Close the server normally and refresh.
