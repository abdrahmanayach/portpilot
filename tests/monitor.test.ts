import test from "node:test";
import assert from "node:assert/strict";
import { canStop, identity, snapshot } from "../desktop/monitor.mjs";
import { createServer } from "node:net";
import { local, type Listener } from "../src/features/listeners/model.ts";
test("process identity includes start time and restricts targets", () => {
  const row = { pid: 123456, name: "node", started: "321" };
  assert.ok(canStop(row));
  assert.ok(!canStop({ ...row, name: "System" }));
  assert.ok(!canStop({ ...row, started: "" }));
  assert.notEqual(identity(row), identity({ ...row, started: "123" }));
});
test(
  "reads a live listener",
  { skip: process.platform !== "win32" },
  async (t) => {
    const server = createServer();
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    t.after(() => {
      server.close();
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const row = (await snapshot()).find(
      (r: Listener) => r.port === address.port && r.pid === process.pid,
    );
    assert.ok(row && local(row));
    assert.equal(row.stoppable, false);
  },
);
