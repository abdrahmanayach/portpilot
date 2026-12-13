import { app, BrowserWindow, ipcMain, dialog, Menu } from "electron";
import { fileURLToPath } from "node:url";
import { snapshot, stop } from "./monitor.mjs";
async function start() {
  Menu.setApplicationMenu(null);
  const window = new BrowserWindow({
    width: 1090,
    height: 740,
    minWidth: 760,
    minHeight: 560,
    backgroundColor: "#101218",
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      preload: fileURLToPath(new URL("./preload.cjs", import.meta.url)),
    },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event) => event.preventDefault());
  let pending;
  function read() {
    return (pending ??= snapshot().finally(() => (pending = undefined)));
  }
  ipcMain.handle("listeners", (event) => {
    if (event.senderFrame === window.webContents.mainFrame) return read();
  });
  ipcMain.handle("stop", async (event, id) => {
    if (event.senderFrame !== window.webContents.mainFrame) return;
    const row = (await read()).find((item) => item.id === id);
    if (!row?.stoppable) throw Error("Unavailable");
    const choice = await dialog.showMessageBox(window, {
      type: "warning",
      buttons: ["Cancel", "End process"],
      defaultId: 0,
      cancelId: 0,
      message: "End " + row.name + " (PID " + row.pid + ")?",
      detail:
        "This force-stops the entire process, including port " +
        row.port +
        " and its other listeners. Unsaved work may be lost.",
    });
    if (choice.response === 1) await stop(id);
  });
  await window.loadFile(
    fileURLToPath(new URL("../dist/index.html", import.meta.url)),
  );
}
app
  .whenReady()
  .then(start)
  .catch((error) => {
    dialog.showErrorBox("PortPilot could not start", error.message);
    app.exit(1);
  });
