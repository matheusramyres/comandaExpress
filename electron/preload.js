const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  printCommand: (text) => ipcRenderer.send("print-order", text),
});
