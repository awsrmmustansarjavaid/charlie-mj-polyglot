import { z } from 'zod';

/** Device profiles used by the mobile-app view. `desktop` disables emulation and the mobile user agent. */
export const DEVICE_PRESETS = {
  iphone: { label: 'iPhone 15 (390 × 844)', width: 390, height: 844, mobile: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' },
  pixel: { label: 'Pixel 8 (412 × 915)', width: 412, height: 915, mobile: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36' },
  desktop: { label: 'Desktop (no emulation)', width: 1100, height: 760, mobile: false, userAgent: '' },
} as const;
export type DevicePreset = keyof typeof DEVICE_PRESETS;

const Bool = (d: boolean) => z.boolean().default(d);

export const SettingsSchema = z.object({
  general: z.object({
    startSection: z.enum(['Dashboard', 'Social Workspace', 'Saved Content']).default('Social Workspace'),
    defaultPlatform: z.enum(['instagram', 'tiktok', 'facebook', 'youtube']).default('instagram'),
    defaultView: z.enum(['app', 'captured']).default('app'),
    confirmBeforeClearing: Bool(true),
  }).prefault({}),
  browser: z.object({
    devicePreset: z.enum(['iphone', 'pixel', 'desktop']).default('iphone'),
    zoomPercent: z.number().int().min(50).max(200).default(100),
    openExternalLinksInSystemBrowser: Bool(true),
    allowMicrophoneCamera: Bool(false),
    allowNotifications: Bool(false),
    allowLocation: Bool(false),
    keepSessionsBetweenRestarts: Bool(true),
    showBottomTabBar: Bool(true),
  }).prefault({}),
  capture: z.object({
    autoOpenCapturedPost: Bool(true),
    includeAuthors: Bool(true),
    includeTimestamps: Bool(false),
    includeHashtags: Bool(true),
    includeMetadata: Bool(true),
    copyFormat: z.enum(['plain', 'structured']).default('structured'),
  }).prefault({}),
  export: z.object({
    defaultFormat: z.enum(['docx', 'pdf', 'md', 'txt', 'csv', 'json', 'html']).default('docx'),
    defaultScope: z.enum(['post', 'caption', 'comments', 'selected', 'translation']).default('post'),
    defaultFolder: z.string().max(1000).default(''),
    utf8Bom: Bool(true),
    pdfPageSize: z.enum(['A4', 'Letter']).default('A4'),
  }).prefault({}),
  language: z.object({
    ocrProvider: z.enum(['offline', 'online']).default('offline'),
    translationProvider: z.enum(['offline', 'online']).default('offline'),
    defaultTargetLanguage: z.enum(['Urdu', 'English', 'Arabic', 'Turkish', 'Persian', 'German', 'French', 'Spanish']).default('Urdu'),
    ocrLanguages: z.array(z.enum(['eng', 'urd', 'ara', 'fas', 'tur'])).default(['eng', 'urd', 'ara']),
    confirmBeforeOnlineProcessing: Bool(true),
  }).prefault({}),
  privacy: z.object({
    localOnlyMode: Bool(true),
    keepBrowserHistory: Bool(true),
    keepClipboardHistory: Bool(false),
    redactLogs: Bool(true),
  }).prefault({}),
});

export type AppSettings = z.infer<typeof SettingsSchema>;
export type SettingsPatch = { [K in keyof AppSettings]?: Partial<AppSettings[K]> };

export const DEFAULT_SETTINGS: AppSettings = SettingsSchema.parse({});

/** Merge a (possibly partial / corrupt) stored value over the defaults. Invalid fields fall back to defaults per section. */
export function resolveSettings(stored: unknown): AppSettings {
  const base = (stored && typeof stored === 'object' ? stored : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[]) {
    const section = (SettingsSchema.shape[key] as z.ZodTypeAny).safeParse(base[key] ?? {});
    out[key] = section.success ? section.data : DEFAULT_SETTINGS[key];
  }
  return out as AppSettings;
}

/** Apply a validated patch (one level deep) and return the new settings. */
export function applyPatch(current: AppSettings, patch: unknown): AppSettings {
  const p = (patch && typeof patch === 'object' ? patch : {}) as Record<string, Record<string, unknown>>;
  const merged: Record<string, unknown> = {};
  for (const key of Object.keys(current) as (keyof AppSettings)[]) merged[key] = { ...current[key], ...(p[key] ?? {}) };
  return resolveSettings(merged);
}

/** Platform sign-in, shortcuts and "am I signed in" cookie names (presence only; values are never read). */
export const PLATFORM_APP = {
  instagram: {
    loginUrl: 'https://www.instagram.com/accounts/login/', cookieHost: 'instagram.com', sessionCookies: ['sessionid'],
    tabs: [['Home', 'https://www.instagram.com/'], ['Explore', 'https://www.instagram.com/explore/'], ['Reels', 'https://www.instagram.com/reels/'], ['Messages', 'https://www.instagram.com/direct/inbox/']],
  },
  tiktok: {
    loginUrl: 'https://www.tiktok.com/login', cookieHost: 'tiktok.com', sessionCookies: ['sessionid', 'sid_tt'],
    tabs: [['For You', 'https://www.tiktok.com/foryou'], ['Following', 'https://www.tiktok.com/following'], ['Explore', 'https://www.tiktok.com/explore'], ['Live', 'https://www.tiktok.com/live']],
  },
  facebook: {
    loginUrl: 'https://www.facebook.com/login/', cookieHost: 'facebook.com', sessionCookies: ['c_user', 'xs'],
    tabs: [['Home', 'https://www.facebook.com/'], ['Watch', 'https://www.facebook.com/watch/'], ['Groups', 'https://www.facebook.com/groups/'], ['Marketplace', 'https://www.facebook.com/marketplace/']],
  },
  youtube: {
    loginUrl: 'https://accounts.google.com/ServiceLogin?service=youtube&continue=https%3A%2F%2Fwww.youtube.com%2F', cookieHost: 'youtube.com', sessionCookies: ['SAPISID', '__Secure-3PAPISID'],
    tabs: [['Home', 'https://www.youtube.com/'], ['Shorts', 'https://www.youtube.com/shorts'], ['Subscriptions', 'https://www.youtube.com/feed/subscriptions'], ['You', 'https://www.youtube.com/feed/you']],
  },
} as const;
