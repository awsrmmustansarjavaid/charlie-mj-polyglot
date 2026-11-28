import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, SettingsPatch } from '../../../../packages/settings/src';
import type { PageExtraction, SocialPlatform } from '../../../../packages/shared-types/src';

export type ExportFormat = 'txt' | 'md' | 'docx' | 'pdf' | 'csv' | 'json' | 'html';

/** The only surface the renderer can reach. Every channel is validated again in the main process. */
const api = {
  browser: {
    open: (platform: SocialPlatform, url: string): Promise<{ platform: SocialPlatform; url: string; title: string }> => ipcRenderer.invoke('browser:open', { platform, url }),
    setBounds: (b: { visible: boolean; platform: SocialPlatform | null; x: number; y: number; width: number; height: number }): Promise<boolean> => ipcRenderer.invoke('browser:set-bounds', b),
    navigate: (platform: SocialPlatform, url: string): Promise<{ url: string }> => ipcRenderer.invoke('browser:navigate', { platform, url }),
    back: (platform: SocialPlatform): Promise<void> => ipcRenderer.invoke('browser:back', platform),
    forward: (platform: SocialPlatform): Promise<void> => ipcRenderer.invoke('browser:forward', platform),
    refresh: (platform: SocialPlatform): Promise<void> => ipcRenderer.invoke('browser:refresh', platform),
    currentUrl: (platform: SocialPlatform): Promise<string> => ipcRenderer.invoke('browser:current-url', platform),
    sessionStatus: (platform: SocialPlatform): Promise<{ signedIn: boolean }> => ipcRenderer.invoke('browser:session-status', platform),
    clearSession: (platform: SocialPlatform): Promise<boolean> => ipcRenderer.invoke('browser:clear-session', platform),
    close: (platform: SocialPlatform): Promise<boolean> => ipcRenderer.invoke('browser:close', platform),
    capturePost: (platform: SocialPlatform): Promise<PageExtraction> => ipcRenderer.invoke('browser:capture-post', platform),
    captureScreenshot: (platform: SocialPlatform): Promise<string> => ipcRenderer.invoke('browser:capture-screenshot', platform),
  },
  exporter: {
    save: (input: { document: unknown; format: ExportFormat; scope: string; options?: Record<string, boolean> }): Promise<{ saved: boolean; path?: string }> => ipcRenderer.invoke('export:save', input),
  },
  library: {
    savePost: (post: unknown): Promise<boolean> => ipcRenderer.invoke('library:save-post', post),
    list: (query?: string): Promise<unknown[]> => ipcRenderer.invoke('library:list', query),
    remove: (id: string): Promise<boolean> => ipcRenderer.invoke('library:delete', id),
  },
  settings: {
    get: (): Promise<AppSettings> => ipcRenderer.invoke('settings:get'),
    update: (patch: SettingsPatch): Promise<AppSettings> => ipcRenderer.invoke('settings:update', patch),
    reset: (): Promise<AppSettings> => ipcRenderer.invoke('settings:reset'),
  },
  app: {
    info: (): Promise<{ version: string; electron: string; chrome: string; platform: string; dataFolder: string; portable: boolean }> => ipcRenderer.invoke('app:info'),
    openDataFolder: (): Promise<boolean> => ipcRenderer.invoke('app:open-data-folder'),
    chooseFolder: (): Promise<string | null> => ipcRenderer.invoke('app:choose-folder'),
    backup: (): Promise<{ saved: boolean; path?: string }> => ipcRenderer.invoke('data:backup'),
    clearLibrary: (): Promise<boolean> => ipcRenderer.invoke('data:clear-library'),
    clearBrowsing: (platform?: SocialPlatform): Promise<boolean> => ipcRenderer.invoke('data:clear-browsing', platform),
  },
  clipboard: { writeText: (text: string): Promise<boolean> => ipcRenderer.invoke('clipboard:write-text', text) },
};

export type PolyglotApi = typeof api;
contextBridge.exposeInMainWorld('polyglot', api);
