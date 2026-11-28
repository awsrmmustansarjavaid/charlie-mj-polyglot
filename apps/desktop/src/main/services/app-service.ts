import { BrowserWindow, app, dialog, ipcMain, session, shell } from 'electron';
import { join } from 'node:path';
import { z } from 'zod';
import { backupDatabase, clearAllLibraryData } from './database-service';

const PLATFORMS = ['instagram', 'tiktok', 'facebook', 'youtube'] as const;

export function registerAppIpc(): void {
  ipcMain.handle('app:info', () => ({
    version: app.getVersion(), electron: process.versions.electron, chrome: process.versions.chrome, platform: process.platform,
    dataFolder: app.getPath('userData'), portable: Boolean(process.env.PORTABLE_EXECUTABLE_DIR),
  }));
  ipcMain.handle('app:open-data-folder', async () => { await shell.openPath(app.getPath('userData')); return true; });
  ipcMain.handle('app:choose-folder', async (event) => {
    const parent = BrowserWindow.fromWebContents(event.sender) ?? undefined;
    const opts = { title: 'Choose a folder', properties: ['openDirectory', 'createDirectory'] as ('openDirectory' | 'createDirectory')[] };
    const r = parent ? await dialog.showOpenDialog(parent, opts) : await dialog.showOpenDialog(opts);
    return r.canceled ? null : (r.filePaths[0] ?? null);
  });
  ipcMain.handle('data:backup', async (event) => {
    const parent = BrowserWindow.fromWebContents(event.sender) ?? undefined;
    const name = `polyglot-backup-${new Date().toISOString().slice(0, 10)}.sqlite`;
    const opts = { title: 'Back up local library', defaultPath: join(app.getPath('documents'), name), filters: [{ name: 'SQLite database', extensions: ['sqlite'] }] };
    const r = parent ? await dialog.showSaveDialog(parent, opts) : await dialog.showSaveDialog(opts);
    if (r.canceled || !r.filePath) return { saved: false as const };
    await backupDatabase(r.filePath);
    return { saved: true as const, path: r.filePath };
  });
  ipcMain.handle('data:clear-library', () => { clearAllLibraryData(); return true; });
  /** Clears cookies/storage for every platform (signs out of all accounts on this device). */
  ipcMain.handle('data:clear-browsing', async (_e, only: unknown) => {
    const list = only ? [z.enum(PLATFORMS).parse(only)] : [...PLATFORMS];
    for (const p of list) for (const part of [`persist:polyglot-${p}-default`, `polyglot-${p}-temp`]) { const s = session.fromPartition(part); await s.clearStorageData(); await s.clearCache(); }
    return true;
  });
}
