const { app, BrowserWindow } = require("electron");
const path = require("path");
const { spawn } = require("child_process");

let serverProcess;

function createWindow() {
  const win = new BrowserWindow({
    width: 1024,
    height: 768,
    fullscreen: false,
    resizable: true,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile(path.join(__dirname, "build", "index.html"));
}

app.whenReady().then(() => {
  // 🔹 Ruta completa al server.js
  const serverPath = path.join(__dirname, "backend-turnos", "server.js");

  // 🔹 Iniciar el servidor Node.js automáticamente
  serverProcess = spawn("node", [serverPath], {
    shell: true,
    detached: false
  });

  // Mostrar logs del servidor en la consola
  serverProcess.stdout.on("data", data => {
    console.log(`Servidor: ${data}`);
  });

  serverProcess.stderr.on("data", data => {
    console.error(`Error servidor: ${data}`);
  });

  // Esperar un poco para que el servidor arranque antes de abrir la ventana
  setTimeout(createWindow, 1500);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  // 🔹 Cerrar el servidor cuando se cierre la app
  if (serverProcess) serverProcess.kill();
  if (process.platform !== "darwin") app.quit();
});
