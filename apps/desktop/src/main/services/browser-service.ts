import { BrowserWindow, WebContentsView, ipcMain, session, shell } from 'electron';
import { z } from 'zod';
import { extractPostFromDocument } from '../../../../../packages/content-extractor/src/page-extractor';
import { DEVICE_PRESETS, PLATFORM_APP } from '../../../../../packages/settings/src';
import type { PageExtraction, SocialPlatform } from '../../../../../packages/shared-types/src';
import { getSettings, onSettingsChanged } from './settings-service';

/**
 * Mobile-app view.
 *
 * Instagram and TikTok expose no official API for a user's personal feed, so Polyglot runs the OFFICIAL mobile site in an
 * isolated Chromium view with a mobile device profile (user agent + touch/viewport emulation). The user signs in on the
 * official page themselves; Polyglot never sees or stores passwords. The renderer measures the screen area and sends exact
 * bounds, so the view can never overlap the surrounding UI.
 */
const PlatformSchema = z.enum(['instagram', 'tiktok', 'facebook', 'youtube', 'web']);
const OpenSchema = z.object({ platform: PlatformSchema, url: z.string().url() });
const BoundsSchema = z.object({
  visible: z.boolean(), platform: PlatformSchema.nullable(),
  x: z.number().int().min(0).max(10000), y: z.number().int().min(0).max(10000),
  width: z.number().int().min(0).max(10000), height: z.number().int().min(0).max(10000),
});

/** Hosts a social view may navigate to. Login flows hop between these (e.g. YouTube → Google sign-in). */
const ALLOWED_SUFFIXES = ['instagram.com', 'facebook.com', 'fb.com', 'tiktok.com', 'tiktokv.com', 'youtube.com', 'google.com', 'gstatic.com', 'googleusercontent.com', 'cdninstagram.com', 'fbcdn.net'];
const hostAllowed = (host: string): boolean => ALLOWED_SUFFIXES.some((s) => host === s || host.endsWith(`.${s}`));

export function validateSocialUrl(raw: string): string {
  const url = new URL(raw);
  if (url.protocol !== 'https:') throw new Error('Only HTTPS browser destinations are allowed.');
  if (!hostAllowed(url.hostname)) throw new Error('This destination is not in the approved browser host list.');
  return url.toString();
}

const views = new Map<SocialPlatform, WebContentsView>();
const lastSize = new Map<SocialPlatform, { width: number; height: number }>();
let activePlatform: SocialPlatform | null = null;

const partitionFor = (platform: SocialPlatform): string =>
  getSettings().browser.keepSessionsBetweenRestarts ? `persist:polyglot-${platform}-default` : `polyglot-${platform}-temp`;

function mainWindow(): BrowserWindow {
  const win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed());
  if (!win) throw new Error('Main window is unavailable.');
  return win;
}

/** Apply device profile, zoom and emulation from the current settings to one view. */
function applyDeviceSettings(platform: SocialPlatform, view: WebContentsView): void {
  const { devicePreset, zoomPercent } = getSettings().browser;
  const preset = DEVICE_PRESETS[devicePreset];
  const wc = view.webContents;
  wc.setUserAgent(preset.mobile ? preset.userAgent : wc.session.getUserAgent().replace(/\s*Electron\/\S+/, ''));
  wc.setZoomFactor(zoomPercent / 100);
  const size = lastSize.get(platform);
  if (preset.mobile && size && size.width > 0 && size.height > 0) {
    wc.enableDeviceEmulation({ screenPosition: 'mobile', screenSize: size, viewPosition: { x: 0, y: 0 }, deviceScaleFactor: 0, viewSize: size, scale: 1 });
  } else { wc.disableDeviceEmulation(); }
}

function ensureView(platform: SocialPlatform): WebContentsView {
  const existing = views.get(platform);
  if (existing) return existing;
  const partition = partitionFor(platform);
  const ses = session.fromPartition(partition);
  // Permissions follow the Settings page; everything is denied by default.
  const allowed = (permission: string): boolean => {
    const b = getSettings().browser;
    if (permission === 'media') return b.allowMicrophoneCamera;
    if (permission === 'notifications') return b.allowNotifications;
    if (permission === 'geolocation') return b.allowLocation;
    return permission === 'fullscreen';
  };
  ses.setPermissionRequestHandler((_wc, permission, callback) => callback(allowed(permission)));
  ses.setPermissionCheckHandler((_wc, permission) => allowed(permission));

  const view = new WebContentsView({ webPreferences: { partition, contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true } });
  view.setBounds({ x: 0, y: 0, width: 0, height: 0 });
  view.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const safe = validateSocialUrl(url);
      void view.webContents.loadURL(safe); // pop-ups such as "Continue with Google" stay inside the isolated view
    } catch {
      try { if (getSettings().browser.openExternalLinksInSystemBrowser && new URL(url).protocol === 'https:') void shell.openExternal(url); } catch { /* ignore malformed URLs */ }
    }
    return { action: 'deny' };
  });
  view.webContents.on('will-navigate', (event, url) => { try { validateSocialUrl(url); } catch { event.preventDefault(); } });
  mainWindow().contentView.addChildView(view);
  views.set(platform, view);
  applyDeviceSettings(platform, view);
  return view;
}

function viewFor(platform: SocialPlatform): WebContentsView {
  const view = views.get(platform);
  if (!view) throw new Error('Open the platform first.');
  return view;
}

/** Presence of a session cookie only. Cookie values are never read, logged or transmitted. */
async function isSignedIn(platform: SocialPlatform): Promise<boolean> {
  if (platform === 'web') return false;
  const cfg = PLATFORM_APP[platform];
  const ses = session.fromPartition(partitionFor(platform));
  const cookies = await ses.cookies.get({ domain: cfg.cookieHost });
  return cookies.some((c) => (cfg.sessionCookies as readonly string[]).includes(c.name) && c.value.length > 0);
}

export function registerBrowserIpc(): void {
  onSettingsChanged(() => { for (const [platform, view] of views) applyDeviceSettings(platform, view); });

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
      if (show) { lastSize.set(platform, { width: b.width, height: b.height }); applyDeviceSettings(platform, view); }
    }
    return true;
  });

  ipcMain.handle('browser:navigate', async (_e, input: unknown) => {
    const { platform, url } = OpenSchema.parse(input);
    const view = viewFor(platform);
    await view.webContents.loadURL(validateSocialUrl(url));
    return { url: view.webContents.getURL() };
  });
  ipcMain.handle('browser:back', (_e, p: unknown) => { const v = views.get(PlatformSchema.parse(p)); if (v?.webContents.navigationHistory.canGoBack()) v.webContents.navigationHistory.goBack(); });
  ipcMain.handle('browser:forward', (_e, p: unknown) => { const v = views.get(PlatformSchema.parse(p)); if (v?.webContents.navigationHistory.canGoForward()) v.webContents.navigationHistory.goForward(); });
  ipcMain.handle('browser:refresh', (_e, p: unknown) => { views.get(PlatformSchema.parse(p))?.webContents.reload(); });
  ipcMain.handle('browser:current-url', (_e, p: unknown) => views.get(PlatformSchema.parse(p))?.webContents.getURL() ?? '');
  ipcMain.handle('browser:session-status', async (_e, p: unknown) => ({ signedIn: await isSignedIn(PlatformSchema.parse(p)) }));

  /** Sign out locally: clears this platform's cookies and storage and reloads its start page. */
  ipcMain.handle('browser:clear-session', async (_e, p: unknown) => {
    const platform = PlatformSchema.parse(p);
    const ses = session.fromPartition(partitionFor(platform));
    await ses.clearStorageData(); await ses.clearCache();
    const view = views.get(platform);
    if (view && platform !== 'web') await view.webContents.loadURL(PLATFORM_APP[platform].tabs[0]![1]);
    return true;
  });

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
    const script = `(${extractPostFromDocument.toString()})(document, ${JSON.stringify(platform)}, location.href)`;
    return (await viewFor(platform).webContents.executeJavaScript(script, true)) as PageExtraction;
  });

  ipcMain.handle('browser:capture-screenshot', async (_e, p: unknown) => (await viewFor(PlatformSchema.parse(p)).webContents.capturePage()).toDataURL());
}
