import { app, BrowserWindow, Menu, shell } from 'electron';
import { join } from 'node:path';
import { registerBrowserIpc } from './services/browser-service';
import { initializeDatabase } from './services/database-service';
import { registerExportIpc } from './services/export-service';
import { registerLibraryIpc } from './services/library-service';
import { registerAppIpc } from './services/app-service';
import { registerSettingsIpc } from './services/settings-service';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1480, height: 940, minWidth: 1120, minHeight: 720,
    backgroundColor: '#0b0d16', show: false, autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
    },
  });
  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try { const parsed = new URL(url); if (parsed.protocol === 'https:') void shell.openExternal(url); } catch { /* Ignore malformed destinations. */ }
    return { action: 'deny' };
  });
  if (process.env.ELECTRON_RENDERER_URL) void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  else void mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  initializeDatabase();
  registerSettingsIpc();
  registerAppIpc();
  registerBrowserIpc();
  registerExportIpc();
  registerLibraryIpc();
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
