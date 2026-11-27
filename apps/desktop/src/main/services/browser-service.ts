import { app, BrowserWindow, WebContentsView, ipcMain, session } from 'electron';
import { z } from 'zod';

const CreateTabSchema = z.object({ id: z.string().min(1).max(80), url: z.string().url(), platform: z.enum(['instagram','tiktok','facebook','youtube','web']) });
const NavigateSchema = z.object({ id: z.string().min(1).max(80), url: z.string().url() });
const allowedHosts = new Set(['www.instagram.com','instagram.com','www.tiktok.com','tiktok.com','www.facebook.com','facebook.com','www.youtube.com','youtube.com','m.youtube.com']);
const views = new Map<string, WebContentsView>();
let activeId: string | null = null;
let browserVisible = false;
let viewportMode: 'mobile' | 'desktop' = 'mobile';

function validateSocialUrl(raw: string): string {
  const url = new URL(raw);
  if (url.protocol !== 'https:') throw new Error('Only HTTPS browser destinations are allowed.');
  if (!allowedHosts.has(url.hostname) && url.hostname !== 'www.google.com') throw new Error('This destination is not in the approved browser host list.');
  return url.toString();
}
function getWindow(): BrowserWindow { const win = BrowserWindow.getAllWindows()[0]; if (!win) throw new Error('Main window is unavailable.'); return win; }
function layoutViews(): void {
  const win = BrowserWindow.getAllWindows()[0]; if (!win) return;
  const [rawWidth, rawHeight] = win.getContentSize();
  // Electron typings may mark tuple entries optional; keep layout arithmetic safe.
  const width = rawWidth ?? 1480;
  const height = rawHeight ?? 940;
  for (const [id, view] of views) {
    const visible = browserVisible && id === activeId;
    const availableWidth = Math.max(420, width - 520);
    const viewWidth = viewportMode === 'mobile' ? Math.min(430, availableWidth) : availableWidth;
    const x = 250 + Math.max(0, Math.floor((availableWidth - viewWidth) / 2));
    view.setBounds(visible ? { x, y: 218, width: viewWidth, height: Math.max(300, height - 250) } : { x: 0, y: 0, width: 0, height: 0 });
  }
}
function createView(id: string, platform: string): WebContentsView {
  const partition = `persist:polyglot-${platform}-default`;
  const ses = session.fromPartition(partition);
  ses.setPermissionRequestHandler((_wc, permission, callback) => {
    // Deny by default. A future permission UI can grant narrowly scoped permissions.
    callback(false);
  });
  const view = new WebContentsView({ webPreferences: { partition, contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true } });
  view.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  view.webContents.on('will-navigate', (event, url) => {
    try { validateSocialUrl(url); } catch { event.preventDefault(); }
  });
  getWindow().contentView.addChildView(view);
  views.set(id, view);
  return view;
}
export function registerBrowserIpc(): void {
  ipcMain.handle('browser:create-tab', async (_event, input: unknown) => {
    const parsed = CreateTabSchema.parse(input); const url = validateSocialUrl(parsed.url);
    const view = createView(parsed.id, parsed.platform); activeId = parsed.id; layoutViews(); await view.webContents.loadURL(url);
    return { id: parsed.id, url: view.webContents.getURL(), title: view.webContents.getTitle() };
  });
  ipcMain.handle('browser:set-layout', (_event, input: unknown) => {
    const parsed = z.object({ visible: z.boolean(), viewport: z.enum(['mobile','desktop']) }).parse(input);
    browserVisible = parsed.visible; viewportMode = parsed.viewport; layoutViews(); return true;
  });
  ipcMain.handle('browser:activate-tab', (_event, id: unknown) => {
    if (typeof id !== 'string' || !views.has(id)) throw new Error('Unknown browser tab.'); activeId = id; layoutViews(); return true;
  });
  ipcMain.handle('browser:navigate', async (_event, input: unknown) => {
    const parsed = NavigateSchema.parse(input); const view = views.get(parsed.id); if (!view) throw new Error('Unknown browser tab.');
    await view.webContents.loadURL(validateSocialUrl(parsed.url)); return { url: view.webContents.getURL() };
  });
  ipcMain.handle('browser:back', (_event, id: unknown) => { const v = typeof id === 'string' ? views.get(id) : undefined; if (v?.webContents.navigationHistory.canGoBack()) v.webContents.navigationHistory.goBack(); });
  ipcMain.handle('browser:forward', (_event, id: unknown) => { const v = typeof id === 'string' ? views.get(id) : undefined; if (v?.webContents.navigationHistory.canGoForward()) v.webContents.navigationHistory.goForward(); });
  ipcMain.handle('browser:refresh', (_event, id: unknown) => { const v = typeof id === 'string' ? views.get(id) : undefined; v?.webContents.reload(); });
  ipcMain.handle('browser:close-tab', (_event, id: unknown) => {
    if (typeof id !== 'string') return false; const view = views.get(id); if (!view) return false;
    getWindow().contentView.removeChildView(view); view.webContents.close(); views.delete(id); if (activeId === id) activeId = views.keys().next().value ?? null; layoutViews(); return true;
  });
  ipcMain.handle('browser:capture-visible-text', async (_event, id: unknown) => {
    if (typeof id !== 'string') throw new Error('Invalid tab identifier.'); const view = views.get(id); if (!view) throw new Error('Unknown browser tab.');
    // User-triggered, read-only extraction of visible page text. No hidden endpoints or background crawling.
    return view.webContents.executeJavaScript(`(() => ({ title: document.title, url: location.href, text: document.body?.innerText?.slice(0, 100000) ?? '', capturedAt: new Date().toISOString() }))()`, true);
  });
  app.on('browser-window-created', (_event, window) => { window.on('resize', layoutViews); });
}
