// const { app, BrowserWindow } = require("electron");
// const path = require("path");

// function createWindow() {
//   const win = new BrowserWindow({
//     width: 1200,
//     height: 800,
//     autoHideMenuBar: true,
//     webPreferences: {
//       preload: path.join(__dirname, "preload.js"),
//       contextIsolation: true,
//       nodeIntegration: false,
//     },
//   });

//   win.loadURL("http://localhost:5173");
//   win.webContents.openDevTools();
// }

// app.whenReady().then(() => {
//   createWindow();

//   app.on("activate", () => {
//     if (BrowserWindow.getAllWindows().length === 0) {
//       createWindow();
//     }
//   });
// });

// app.on("window-all-closed", () => {
//   if (process.platform !== "darwin") {
//     app.quit();
//   }
// });

const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      // AJUSTE CRUCIAL: Garanta que o caminho para o seu preload.js esteja correto
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true, // Mantém o ambiente seguro e isolado
      nodeIntegration: false, // Recomendado junto com o contextIsolation
    },
  });

  // Dentro da sua função createWindow() no main.js
  const isDev = !app.isPackaged;

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    // Carrega o index.html da pasta build do React
    mainWindow.loadFile(path.join(__dirname, "build", "index.html"));
  }

  // Carrega o seu app React (seja via localhost em dev ou arquivo index.html em prod)
  //   mainWindow.loadURL("http://localhost:5173");
}

// Lógica de recebimento do comando de impressão (como configuramos antes)
ipcMain.on("print-order", (event, asciiText) => {
  let workerWindow = new BrowserWindow({ show: false });
  const htmlContent = `
    <html>
    <body style="margin:0; padding:0; font-family:monospace; font-size:12px; white-space: pre;">
      ${asciiText}
    </body>
    </html>
  `;
  workerWindow.loadURL(
    `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`,
  );

  workerWindow.webContents.on("did-finish-load", () => {
    workerWindow.webContents.print(
      {
        silent: true,
        printBackground: true,
        margins: { marginType: "none" },
      },
      (success, failureReason) => {
        if (!success) console.log("Falha na impressão:", failureReason);
        workerWindow.close();
      },
    );
  });
});

app.whenReady().then(createWindow);
