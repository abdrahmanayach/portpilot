import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync } from "node:fs";
const run = promisify(execFile);
const script = readFileSync(
  new URL("./listeners.ps1", import.meta.url),
  "utf8",
);
async function powershell(source) {
  const { stdout } = await run(
    process.env.SystemRoot +
      "\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-EncodedCommand",
      Buffer.from(source, "utf16le").toString("base64"),
    ],
    { windowsHide: true, timeout: 12000, maxBuffer: 8388608 },
  );
  return stdout.trim();
}
export function canStop(row) {
  return (
    row.pid > 4 &&
    row.pid !== process.pid &&
    /^\d+$/.test(row.started) &&
    /^(node|bun|deno|python[\d.]*|php|ruby|dotnet|java|go)$/i.test(row.name)
  );
}
export const identity = (row) =>
  [row.pid, row.started, row.address, row.port].join("/");
export async function snapshot() {
  const rows = JSON.parse(await powershell(script));
  return rows.map((row) => ({
    ...row,
    id: identity(row),
    stoppable: canStop(row),
  }));
}
export async function stop(id) {
  const row = (await snapshot()).find((item) => item.id === id);
  if (!row?.stoppable) throw Error("Listener changed");
  await powershell(`$ErrorActionPreference='Stop'
$p=Get-Process -Id ${row.pid}
$handle=$p.Handle
if($p.StartTime.ToUniversalTime().Ticks.ToString() -ne '${row.started}') {throw 'Changed'}
$p.Kill()`);
}
