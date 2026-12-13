import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { filterRows } from "../src/features/listeners/model.ts";
test(
  "Windows table filters UDP and connected sockets and resolves process metrics",
  { skip: process.platform !== "win32" },
  () => {
    const source = readFileSync("desktop/listeners.ps1", "utf8");
    const script =
      "& {\n" +
      source +
      '\n} -Lines @("TCP 127.0.0.1:3000 0.0.0.0:0 LISTENING $PID","TCP [::]:443 [::]:0 LISTENING $PID","UDP 0.0.0.0:53 *:* $PID","TCP 0.0.0.0:443 127.0.0.1:3000 ESTABLISHED $PID")';
    const rows = JSON.parse(
      execFileSync(
        "powershell.exe",
        [
          "-NoProfile",
          "-EncodedCommand",
          Buffer.from(script, "utf16le").toString("base64"),
        ],
        { encoding: "utf8", windowsHide: true },
      ),
    );
    assert.equal(rows.length, 2);
    assert.equal(filterRows(rows, "power", "Loopback", [])[0].port, 3000);
    assert.equal(filterRows(rows, "", "Pinned", [443])[0].address, "[::]");
    assert.ok(rows[0].memory > 0);
  },
);
