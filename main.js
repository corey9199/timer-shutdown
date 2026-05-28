const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain } = require('electron');
const path = require('path');
const { exec } = require('child_process');

let mainWindow;
let tray;
let shutdownTimer = null;
let remainingSeconds = 0;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 360,
    height: 280,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      nodeIntegration: true
    }
  });

  mainWindow.loadFile('index.html');
  mainWindow.setMenuBarVisibility(false);
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'icon.png'));
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示', click: () => mainWindow.show() },
    { label: '退出', click: () => app.quit() }
  ]);

  tray.setToolTip('定时关机');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => mainWindow.show());
}

function setShutdownTimer(seconds) {
  if (shutdownTimer) {
    clearInterval(shutdownTimer);
    shutdownTimer = null;
  }

  remainingSeconds = seconds;
  mainWindow.webContents.send('timer-update', remainingSeconds);

  shutdownTimer = setInterval(() => {
    remainingSeconds--;
    mainWindow.webContents.send('timer-update', remainingSeconds);

    if (remainingSeconds <= 0) {
      clearInterval(shutdownTimer);
      shutdownTimer = null;
      exec('shutdown /s /t 0');
    }
  }, 1000);
}

function cancelShutdown() {
  if (shutdownTimer) {
    clearInterval(shutdownTimer);
    shutdownTimer = null;
  }
  remainingSeconds = 0;
  mainWindow.webContents.send('timer-update', remainingSeconds);
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

ipcMain.on('set-timer', (event, seconds) => {
  setShutdownTimer(seconds);
});

ipcMain.on('cancel-timer', () => {
  cancelShutdown();
});

ipcMain.handle('get-remaining', () => {
  return remainingSeconds;
});

app.whenReady().then(() => {
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});