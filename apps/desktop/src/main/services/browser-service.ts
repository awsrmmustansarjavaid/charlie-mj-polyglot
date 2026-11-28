import { BrowserWindow, WebContentsView, ipcMain, session } from 'electron';
import { z } from 'zod';
import { extractPostFromDocument } from '../../../../../packages/content-extractor/src/page-extractor';
import type { PageExtraction, SocialPlatform } from '../../../../../packages/shared-types/src';

/**
 * Official-website mode.
 *
 * Each platform gets ONE isolated persistent session (`persist:polyglot-<platform>-default`). The renderer owns
 * the layout: it measures the placeholder element and sends exact bounds, so the website view can never overlap
 * the toolbar (the fixed pixel offsets used previously were the cause of that bug).
 */
const PlatformSchema = z.enum(['instagram', 'tiktok', 'facebook', 'youtube', 'web']);
const OpenSchema = z.object({ platform: PlatformSchema, url: z.string().url() });
const NavigateSchema = z.object({ platform: PlatformSchema, url: z.string().url() });
const BoundsSchema = z.object({
  visible: z.boolean(),
  platform: PlatformSchema.nullable(),
  x: z.number().int().min(0).max(10000), y: z.number().int().min(0).max(10000),
  width: z.number().int().min(0).max(10000), height: z.number().int().min(0).max(10000),
});

/** Hosts a social view may navigate to. Login flows legitimately hop between these (e.g. YouTube → Google sign-in). */
const ALLOWED_SUFFIXES = ['instagram.com', 'facebook.com', 'fb.com', 'tiktok.com', 'youtube.com', 'google.com', 'gstatic.com', 'googleusercontent.com'];
const hostAllowed = (host: string): boolean => ALLOWED_SUFFIXES.some((s) => host === s || host.endsWith(`.${s}`));

export function validateSocialUrl(raw: string): string {
  const url = new URL(raw);
  if (url.protocol !== 'https:') throw new Error('Only HTTPS browser destinations are allowed.');
  if (!hostAllowed(url.hostname)) throw new Error('This destination is not in the approved browser host list.');
  return url.toString();
}

const views = new Map<SocialPlatform, WebContentsView>();
let activePlatform: SocialPlatform | null = null;

function mainWindow(): BrowserWindow {
  const win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed());
  if (!win) throw new Error('Main window is unavailable.');
  return win;
}

function ensureView(platform: SocialPlatform): WebContentsView {
  const existing = views.get(platform);
  if (existing) return existing;
  const partition = `persist:polyglot-${platform}-default`;
  const ses = session.fromPartition(partition);
  // Deny every permission (camera, mic, notifications, geolocation…) until a permission UI exists.
  ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  const view = new WebContentsView({ webPreferences: { partition, contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true } });
  view.setBounds({ x: 0, y: 0, width: 0, height: 0 });
  view.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  view.webContents.on('will-navigate', (event, url) => { try { validateSocialUrl(url); } catch { event.preventDefault(); } });
  mainWindow().contentView.addChildView(view);
  views.set(platform, view);
  return view;
}

function viewFor(platform: SocialPlatform): WebContentsView {
  const view = views.get(platform);
  if (!view) throw new Error('Open the official website for this platform first.');
  return view;
}

export function registerBrowserIpc(): void {
  ipcMain.handle('browser:open', async (_e, input: unknown) => {
    const { platform, url } = OpenSchema.parse(input);
    const view = ensureView(platform);
    activePlatform = platform;
    if (!view.webContents.getURL()) await view.webContents.loadURL(validateSocialUrl(url));
    return { platform, url: view.webContents.getURL(), title: view.webContents.getTitle() };
  });

  ipcMain.handle('browser:set-bounds', (_e, input: unknown) => {
    const b = BoundsSchema.parse(input);
    if (b.platform) activePlatform = b.platform;
    for (const [platform, view] of views) {
      const show = b.visible && platform === activePlatform;
      view.setVisible(show);
      view.setBounds(show ? { x: b.x, y: b.y, width: b.width, height: b.height } : { x: 0, y: 0, width: 0, height: 0 });
    }
    return true;
  });

  ipcMain.handle('browser:navigate', async (_e, input: unknown) => {
    const { platform, url } = NavigateSchema.parse(input);
    const view = viewFor(platform);
    await view.webContents.loadURL(validateSocialUrl(url));
    return { url: view.webContents.getURL() };
  });
  ipcMain.handle('browser:back', (_e, p: unknown) => { const v = views.get(PlatformSchema.parse(p)); if (v?.webContents.navigationHistory.canGoBack()) v.webContents.navigationHistory.goBack(); });
  ipcMain.handle('browser:forward', (_e, p: unknown) => { const v = views.get(PlatformSchema.parse(p)); if (v?.webContents.navigationHistory.canGoForward()) v.webContents.navigationHistory.goForward(); });
  ipcMain.handle('browser:refresh', (_e, p: unknown) => { views.get(PlatformSchema.parse(p))?.webContents.reload(); });
  ipcMain.handle('browser:current-url', (_e, p: unknown) => views.get(PlatformSchema.parse(p))?.webContents.getURL() ?? '');

  ipcMain.handle('browser:close', (_e, p: unknown) => {
    const platform = PlatformSchema.parse(p);
    const view = views.get(platform);
    if (!view) return false;
    mainWindow().contentView.removeChildView(view);
    view.webContents.close();
    views.delete(platform);
    if (activePlatform === platform) activePlatform = null;
    return true;
  });

  /** Structured, user-triggered capture of what the signed-in user is currently looking at. */
  ipcMain.handle('browser:capture-post', async (_e, p: unknown): Promise<PageExtraction> => {
    const platform = PlatformSchema.parse(p);
    const view = viewFor(platform);
    const script = `(${extractPostFromDocument.toString()})(document, ${JSON.stringify(platform)}, location.href)`;
    return (await view.webContents.executeJavaScript(script, true)) as PageExtraction;
  });

  /** Screenshot of the visible website view, returned as a PNG data URL (kept local). */
  ipcMain.handle('browser:capture-screenshot', async (_e, p: unknown) => {
    const image = await viewFor(PlatformSchema.parse(p)).webContents.capturePage();
    return image.toDataURL();
  });
}
