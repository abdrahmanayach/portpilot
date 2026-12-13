const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("pilot", {
  list: () => ipcRenderer.invoke("listeners"),
  stop: (id) => ipcRenderer.invoke("stop", id),
});
