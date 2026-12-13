import { cp, mkdir, rename, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
const runtime = dirname(createRequire(import.meta.url)("electron"));
const output = join("release", "PortPilot-" + Date.now());
const app = join(output, "resources", "app");
await cp(runtime, output, { recursive: true });
await rename(join(output, "electron.exe"), join(output, "PortPilot.exe"));
await rm(join(output, "resources", "default_app.asar"), { force: true });
await mkdir(app, { recursive: true });
for (const part of ["dist", "desktop", "package.json"])
  await cp(part, join(app, part), { recursive: true });
console.log(output);
