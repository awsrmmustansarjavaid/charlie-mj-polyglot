import { ipcMain } from 'electron';
import { DEFAULT_SETTINGS, applyPatch, resolveSettings, type AppSettings } from '../../../../../packages/settings/src';
import { readSettingsJson, writeSettingsJson } from './database-service';

let cache: AppSettings | null = null;
const listeners = new Set<(s: AppSettings) => void>();

export function getSettings(): AppSettings {
  if (!cache) cache = resolveSettings(readSettingsJson());
  return cache;
}
export function onSettingsChanged(cb: (s: AppSettings) => void): void { listeners.add(cb); }

function commit(next: AppSettings): AppSettings {
  cache = next; writeSettingsJson(next);
  for (const cb of listeners) cb(next);
  return next;
}

export function registerSettingsIpc(): void {
  ipcMain.handle('settings:get', () => getSettings());
  ipcMain.handle('settings:update', (_e, patch: unknown) => commit(applyPatch(getSettings(), patch)));
  ipcMain.handle('settings:reset', () => commit(structuredClone(DEFAULT_SETTINGS)));
}
