import { contextBridge, ipcRenderer } from 'electron';

const api = {
  createTab: (input: { id: string; url: string; platform: 'instagram'|'tiktok'|'facebook'|'youtube'|'web' }) => ipcRenderer.invoke('browser:create-tab', input),
  activateTab: (id: string) => ipcRenderer.invoke('browser:activate-tab', id),
  setBrowserLayout: (input: { visible: boolean; viewport: 'mobile'|'desktop' }) => ipcRenderer.invoke('browser:set-layout', input),
  navigate: (input: { id: string; url: string }) => ipcRenderer.invoke('browser:navigate', input),
  back: (id: string) => ipcRenderer.invoke('browser:back', id),
  forward: (id: string) => ipcRenderer.invoke('browser:forward', id),
  refresh: (id: string) => ipcRenderer.invoke('browser:refresh', id),
  closeTab: (id: string) => ipcRenderer.invoke('browser:close-tab', id),
  captureVisibleText: (id: string) => ipcRenderer.invoke('browser:capture-visible-text', id),
};
contextBridge.exposeInMainWorld('polyglot', api);
