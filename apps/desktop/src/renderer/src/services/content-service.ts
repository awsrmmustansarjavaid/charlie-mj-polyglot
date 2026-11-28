import { create } from 'zustand';
import { formatPostCopy } from '@pkg/content-extractor/src/format-copy';
import type { ExportDocument, ExportFormat } from '@pkg/export/src';
import type { NativePlatform, PageExtraction, PostRecord } from '@pkg/shared-types/src';
import { copyText } from './clipboard-service';
import { DEFAULT_SETTINGS, type AppSettings, type SettingsPatch } from '@pkg/settings/src';

export type Section = 'Dashboard' | 'Social Workspace' | 'Content Extractor' | 'Screenshot & OCR' | 'Translation Studio' | 'Learning Library' | 'Saved Content' | 'Export Manager' | 'Settings';
export type Mode = 'app' | 'captured';
export type ExportScope = 'post' | 'caption' | 'comments' | 'selected' | 'translation';

export const EXPORT_FORMATS: { id: ExportFormat; label: string }[] = [
  { id: 'docx', label: 'Word (.docx)' }, { id: 'pdf', label: 'PDF (.pdf)' }, { id: 'md', label: 'Markdown (.md)' }, { id: 'txt', label: 'Text (.txt)' },
  { id: 'csv', label: 'CSV (.csv)' }, { id: 'json', label: 'JSON (.json)' }, { id: 'html', label: 'HTML (.html)' },
];

const pageToPost = (page: PageExtraction): PostRecord => ({
  id: `capture-${page.platform}-${hash(page.url)}`,
  platform: page.platform === 'web' ? 'instagram' : page.platform, url: page.url, title: page.title, creator: page.creator,
  caption: page.caption, hashtags: page.hashtags, capturedAt: page.capturedAt, mediaKind: page.mediaKind, source: 'capture',
  comments: page.comments.map((c, i) => ({ id: `cap-${hash(page.url)}-${i}`, author: c.author, text: c.text, timestamp: c.timestamp, source: 'visible' as const })),
  commentStats: { collected: page.comments.length, reportedTotal: page.reportedCommentTotal },
});

function hash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Convert a post (optionally limited to a scope) to the shared export document model. */
export function toExportDocument(post: PostRecord, scope: ExportScope, selectedCommentIds: string[] = []): ExportDocument {
  const chosen = scope === 'selected' ? post.comments.filter((c) => selectedCommentIds.includes(c.id)) : post.comments;
  const doc: ExportDocument = {
    title: post.title || `${post.platform[0]?.toUpperCase()}${post.platform.slice(1)} post${post.creator ? ` — @${post.creator.replace(/^@/, '')}` : ''}`,
    platform: post.platform, url: post.url, creator: post.creator, capturedAt: post.capturedAt,
  };
  if (scope !== 'comments' && scope !== 'selected') { doc.caption = post.caption; doc.hashtags = post.hashtags; }
  if (scope === 'post' || scope === 'comments' || scope === 'selected') doc.comments = chosen.map((c) => ({ author: c.author, text: c.text, timestamp: c.timestamp }));
  if (scope === 'post' || scope === 'translation') { doc.originalText = post.ocrText || (scope === 'translation' ? post.caption : undefined); doc.translatedText = post.translatedText; doc.targetLanguage = post.targetLanguage; }
  return doc;
}

export const copyTexts = {
  caption: (p: PostRecord) => p.caption,
  hashtags: (p: PostRecord) => p.hashtags.join(' '),
  post: (p: PostRecord) => [p.caption, '', `Creator: ${p.creator ?? 'Unknown'}`, `Platform: ${p.platform}`, `URL: ${p.url}`].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n'),
  comment: (c: { author?: string; text: string }) => (c.author ? `@${c.author}: ${c.text}` : c.text),
  allComments: (p: PostRecord) => p.comments.map((c, i) => `${i + 1}. ${c.author ? `@${c.author} — ` : ''}${c.text}`).join('\n'),
  everything: (p: PostRecord, plain = false) => (plain ? [p.caption, ...p.comments.map((c, i) => `${i + 1}. ${c.text}`)].join('\n') : formatPostCopy(p, p.comments, {})),
};

interface WorkspaceState {
  section: Section; platform: NativePlatform; mode: Mode;
  settings: AppSettings; settingsLoaded: boolean;
  captured: PostRecord[]; library: PostRecord[];
  selectedPostId: string | null; selectedCommentIds: string[]; notice: string;
  setSection: (s: Section) => void; setPlatform: (p: NativePlatform) => void; setMode: (m: Mode) => void;
  loadSettings: () => Promise<void>; updateSettings: (patch: SettingsPatch) => Promise<void>; resetSettings: () => Promise<void>;
  selectPost: (id: string | null) => void; toggleComment: (id: string) => void; setNotice: (n: string) => void;
  visiblePosts: (platform?: NativePlatform) => PostRecord[]; selectedPost: () => PostRecord | undefined;
  capture: (platform: NativePlatform) => Promise<void>; attachScreenshot: (platform: NativePlatform) => Promise<void>;
  updatePost: (id: string, patch: Partial<PostRecord>) => void;
  saveSelected: () => Promise<void>; refreshLibrary: () => Promise<void>; removeFromLibrary: (id: string) => Promise<void>;
  exportSelected: (format: ExportFormat, scope: ExportScope, options: Record<string, boolean>) => Promise<void>;
}

export const useWorkspace = create<WorkspaceState>((set, get) => ({
  section: 'Dashboard', platform: 'instagram', mode: 'app',
  settings: DEFAULT_SETTINGS, settingsLoaded: false,
  captured: [], library: [], selectedPostId: null, selectedCommentIds: [], notice: 'Ready — your content stays on this device by default.',
  setSection: (section) => set({ section }), setPlatform: (platform) => set({ platform, selectedPostId: null, selectedCommentIds: [] }),
  setMode: (mode) => set({ mode }),
  loadSettings: async () => {
    try {
      const settings = await window.polyglot.settings.get();
      set((s) => (s.settingsLoaded ? { settings } : { settings, settingsLoaded: true, section: settings.general.startSection, platform: settings.general.defaultPlatform, mode: settings.general.defaultView }));
    } catch { set({ settingsLoaded: true }); }
  },
  updateSettings: async (patch) => { try { set({ settings: await window.polyglot.settings.update(patch) }); } catch (e) { set({ notice: `Could not save settings: ${String(e)}` }); } },
  resetSettings: async () => { try { set({ settings: await window.polyglot.settings.reset(), notice: 'Settings restored to defaults.' }); } catch (e) { set({ notice: String(e) }); } },
  selectPost: (selectedPostId) => set({ selectedPostId, selectedCommentIds: [] }), setNotice: (notice) => set({ notice }),
  toggleComment: (id) => set((s) => ({ selectedCommentIds: s.selectedCommentIds.includes(id) ? s.selectedCommentIds.filter((x) => x !== id) : [...s.selectedCommentIds, id] })),

  visiblePosts: (platform) => {
    const s = get(); const p = platform ?? s.platform;
    const real = [...s.captured, ...s.library].filter((x) => x.platform === p);
    return real.filter((x, i, a) => a.findIndex((y) => y.url === x.url) === i);
  },
  selectedPost: () => { const s = get(); const all = [...s.captured, ...s.library]; return all.find((x) => x.id === s.selectedPostId); },

  capture: async (platform) => {
    try {
      const page = await window.polyglot.browser.capturePost(platform);
      const post = pageToPost(page);
      set((s) => ({ captured: [post, ...s.captured.filter((c) => c.url !== post.url)], selectedPostId: s.settings.capture.autoOpenCapturedPost ? post.id : s.selectedPostId, selectedCommentIds: [],
        notice: `Captured ${post.comments.length} visible comment${post.comments.length === 1 ? '' : 's'}${page.reportedCommentTotal ? ` (page reports ${page.reportedCommentTotal.toLocaleString()})` : ''}. Strategy: ${page.diagnostics.captionStrategy}.` }));
    } catch (e) { set({ notice: `Capture failed: ${String(e)}` }); }
  },
  attachScreenshot: async (platform) => {
    const post = get().selectedPost();
    if (!post) { set({ notice: 'Capture a post first, then attach a screenshot to it.' }); return; }
    try {
      const shot = await window.polyglot.browser.captureScreenshot(platform);
      get().updatePost(post.id, { screenshotDataUrl: shot }); set({ notice: 'Screenshot attached to the selected post (stored locally only).' });
    } catch (e) { set({ notice: `Screenshot failed: ${String(e)}` }); }
  },
  updatePost: (id, patch) => set((s) => ({ captured: s.captured.map((p) => (p.id === id ? { ...p, ...patch } : p)), library: s.library.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),

  saveSelected: async () => {
    const post = get().selectedPost(); if (!post) return;
    try {
      const { comments, ...rest } = post;
      await window.polyglot.library.savePost({ id: post.id, platform: post.platform, url: post.url, creator: post.creator, caption: post.caption, capturedAt: post.capturedAt,
        comments: comments.map((c) => ({ author: c.author, text: c.text })),
        extra: { hashtags: rest.hashtags, mediaKind: rest.mediaKind, ocrText: rest.ocrText, translatedText: rest.translatedText, targetLanguage: rest.targetLanguage, reportedTotal: rest.commentStats.reportedTotal, title: rest.title, notes: rest.notes } });
      await get().refreshLibrary(); set({ notice: 'Saved to your local library.' });
    } catch (e) { set({ notice: `Save failed: ${String(e)}` }); }
  },
  refreshLibrary: async () => {
    try {
      const rows = (await window.polyglot.library.list()) as { id: string; platform: NativePlatform; url: string; creator?: string; caption: string; capturedAt: string; comments: PostRecord['comments']; extra: Record<string, unknown> }[];
      set({ library: rows.map((r) => ({ id: r.id, platform: r.platform, url: r.url, creator: r.creator, caption: r.caption, capturedAt: r.capturedAt, comments: r.comments, hashtags: (r.extra.hashtags as string[]) ?? [],
        mediaKind: (r.extra.mediaKind as PostRecord['mediaKind']) ?? 'text', source: 'library' as const, title: r.extra.title as string | undefined, ocrText: r.extra.ocrText as string | undefined,
        translatedText: r.extra.translatedText as string | undefined, targetLanguage: r.extra.targetLanguage as string | undefined, notes: r.extra.notes as string | undefined,
        commentStats: { collected: r.comments.length, reportedTotal: r.extra.reportedTotal as number | undefined } })) });
    } catch { /* The library is unavailable outside Electron (e.g. plain browser preview). */ }
  },
  removeFromLibrary: async (id) => { await window.polyglot.library.remove(id); await get().refreshLibrary(); set({ notice: 'Removed from the local library.' }); },

  exportSelected: async (format, scope, options) => {
    const post = get().selectedPost(); if (!post) { set({ notice: 'Select a post to export.' }); return; }
    if (scope === 'selected' && get().selectedCommentIds.length === 0) { set({ notice: 'Tick at least one comment to export a selection.' }); return; }
    try {
      const c = get().settings.capture;
      const result = await window.polyglot.exporter.save({ document: toExportDocument(post, scope, get().selectedCommentIds), format, scope, options: { includeAuthors: c.includeAuthors, includeTimestamps: c.includeTimestamps, includeHashtags: c.includeHashtags, includeMetadata: c.includeMetadata, ...options } });
      set({ notice: result.saved ? `Exported ${format.toUpperCase()} → ${result.path}` : 'Export cancelled.' });
    } catch (e) { set({ notice: `Export failed: ${String(e)}` }); }
  },
}));

export { copyText };
