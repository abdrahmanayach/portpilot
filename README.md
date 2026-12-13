# PortPilot

Find the Windows process occupying a TCP port before you restart a development server. PortPilot shows the executable name, PID, binding address, memory usage and cumulative CPU time for each listener.

**Windows 10/11 · Electron · React · TypeScript · Windows PowerShell**

## Launch the app

If you have a portable build, open **PortPilot.exe** inside the extracted release folder. Keep the executable alongside its DLLs, locales and resources. Moving the executable by itself breaks the application.

### Build from source

Use Node.js 24 LTS and npm. From the project directory, run

```sh
npm ci
npm run build
npm start
```

Electron downloads its runtime on first use. To create a portable build, run `npm run pack` and open the newly created folder under `release/`. The build is unsigned.

## Investigate a busy port

1. Search for a port such as `3000`. Search also matches process names, PIDs and binding addresses.
2. Compare the PID and binding before taking action. One process can own multiple listeners.
3. Star the port to keep it in **Pinned** across launches. Pins track port numbers, so a replacement process on the same port will appear there too.
4. Use **Pause** to freeze the five-second refresh cycle. Copy the endpoint or refresh manually when needed.

| Display | Meaning |
| --- | --- |
| Loopback | The listener is bound to a local address such as `127.0.0.1` or `[::1]`. |
| Non-loopback | The listener uses another address. Firewall and network rules still determine reachability. |
| RAM | The process working set, repeated on each of its rows. |
| CPU time | Total processor time accumulated by the process, in seconds. |

## Ending a process

**Ending a process can discard unsaved work and close every port it owns.** Prefer stopping your own development server from its terminal when possible.

PortPilot enables the stop action for selected runtime names with a readable process start time. A name match alone cannot establish who owns the work. Check the confirmation dialog carefully. The main process refreshes the listener list and checks the process start time again to guard against PID reuse. The app does not request elevation.

## Development and troubleshooting

- Run `npm test` on Windows to exercise listener parsing, identity checks and a live loopback socket. The tests do not terminate any process.
- If the table is empty, compare it with `netstat -ano` in the same Windows session. Restricted environments can hide sockets. PortPilot displays listening TCP sockets only.
- If launching from source, use `npm start` after building. The Vite development server alone cannot provide the Electron bridge.

The renderer lives in [src/features/listeners](src/features/listeners). The [desktop](desktop) directory contains the preload bridge, process monitor and packaging script. Read the [architecture notes](ARCHITECTURE.md) for the IPC and process identity checks.
