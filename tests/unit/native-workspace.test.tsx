// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, applyPatch } from '../../packages/settings/src';
import type { PostRecord } from '../../packages/shared-types/src';
import { NativeWorkspace } from '../../apps/desktop/src/renderer/src/components/social/NativeWorkspace';
import { SettingsPage } from '../../apps/desktop/src/renderer/src/pages/SettingsPage';
import { useWorkspace } from '../../apps/desktop/src/renderer/src/services/content-service';

const written: string[] = [];
const exported: { document: { comments?: unknown[]; caption?: string }; format: string; options?: Record<string, boolean> }[] = [];
let signedIn = false;
let stored = structuredClone(DEFAULT_SETTINGS);
const api = () => (window as unknown as { polyglot: Record<string, Record<string, ReturnType<typeof vi.fn>>> }).polyglot;

const post = (over: Partial<PostRecord> = {}): PostRecord => ({
  id: 'c1', platform: 'instagram', url: 'https://www.instagram.com/p/abc/', creator: 'real_user', caption: 'My real caption #tag', hashtags: ['#tag'],
  capturedAt: '2026-11-28T00:00:00Z', mediaKind: 'image', source: 'capture',
  comments: [{ id: 'k1', author: 'one', text: 'First comment', source: 'visible' }, { id: 'k2', author: 'two', text: 'سلام دنیا', source: 'visible' }],
  commentStats: { collected: 2, reportedTotal: 120 }, ...over,
});

beforeEach(() => {
  written.length = 0; exported.length = 0; signedIn = false; stored = structuredClone(DEFAULT_SETTINGS);
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  (window as unknown as { polyglot: unknown }).polyglot = {
    browser: {
      open: vi.fn(async () => ({ platform: 'instagram', url: '', title: '' })), setBounds: vi.fn(async () => true), navigate: vi.fn(async (_p: string, url: string) => ({ url })),
      back: vi.fn(), forward: vi.fn(), refresh: vi.fn(), currentUrl: vi.fn(async () => ''), close: vi.fn(),
      sessionStatus: vi.fn(async () => ({ signedIn })), clearSession: vi.fn(async () => true),
      capturePost: vi.fn(), captureScreenshot: vi.fn(),
    },
    exporter: { save: vi.fn(async (input: never) => { exported.push(input); return { saved: true, path: 'C:/x/out.docx' }; }) },
    library: { savePost: vi.fn(async () => true), list: vi.fn(async () => []), remove: vi.fn(async () => true) },
    settings: {
      get: vi.fn(async () => stored),
      update: vi.fn(async (patch: unknown) => (stored = applyPatch(stored, patch))),
      reset: vi.fn(async () => (stored = structuredClone(DEFAULT_SETTINGS))),
    },
    app: {
      info: vi.fn(async () => ({ version: '0.3.0', electron: '39', chrome: '140', platform: 'win32', dataFolder: 'C:/data', portable: false })),
      openDataFolder: vi.fn(), chooseFolder: vi.fn(async () => 'D:/Exports'), backup: vi.fn(async () => ({ saved: true, path: 'D:/b.sqlite' })), clearLibrary: vi.fn(async () => true), clearBrowsing: vi.fn(async () => true),
    },
    clipboard: { writeText: vi.fn(async (t: string) => { written.push(t); return true; }) },
  };
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  useWorkspace.setState({ section: 'Social Workspace', platform: 'instagram', mode: 'app', settings: structuredClone(DEFAULT_SETTINGS), captured: [], library: [], selectedPostId: null, selectedCommentIds: [] });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('no sample data', () => {
  it('never shows SAMPLE content or invented posts, in any platform or view', () => {
    for (const platform of ['instagram', 'tiktok', 'facebook', 'youtube'] as const) {
      useWorkspace.setState({ platform, mode: 'captured' });
      const { container, unmount } = render(<NativeWorkspace />);
      expect(container.textContent).not.toMatch(/sample/i);
      expect(screen.getByText(/No captured .* posts yet/)).toBeTruthy();
      unmount();
    }
    expect(useWorkspace.getState().visiblePosts('instagram')).toEqual([]);
  });
});

describe('Mobile app view', () => {
  it('opens the official site for the chosen platform in a phone frame and shows login state', async () => {
    render(<NativeWorkspace />);
    await waitFor(() => expect(api().browser.open).toHaveBeenCalledWith('instagram', 'https://www.instagram.com/'));
    expect(await screen.findByText(/Not signed in to Instagram/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Log in/ })).toBeTruthy();
  });

  it('Log in goes to the OFFICIAL login page (no credentials handled by the app)', async () => {
    render(<NativeWorkspace />);
    fireEvent.click(await screen.findByRole('button', { name: /Log in/ }));
    expect(api().browser.navigate).toHaveBeenCalledWith('instagram', 'https://www.instagram.com/accounts/login/');
  });

  it('shows signed-in state and lets the user sign out locally', async () => {
    signedIn = true;
    render(<NativeWorkspace />);
    expect(await screen.findByText(/Signed in to Instagram/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Sign out/ }));
    await waitFor(() => expect(api().browser.clearSession).toHaveBeenCalledWith('instagram'));
  });

  it('uses TikTok routes and the app-style bottom tab bar', async () => {
    useWorkspace.setState({ platform: 'tiktok' });
    render(<NativeWorkspace />);
    fireEvent.click(await screen.findByRole('button', { name: 'Following' }));
    expect(api().browser.navigate).toHaveBeenCalledWith('tiktok', 'https://www.tiktok.com/following');
  });

  it('hides the tab bar when disabled in settings and hides the overlay on unmount', async () => {
    useWorkspace.setState({ settings: applyPatch(DEFAULT_SETTINGS, { browser: { showBottomTabBar: false } }) });
    const { unmount } = render(<NativeWorkspace />);
    expect(screen.queryByRole('navigation', { name: /Instagram navigation/ })).toBeNull();
    unmount();
    expect(api().browser.setBounds).toHaveBeenLastCalledWith(expect.objectContaining({ visible: false }));
  });

  it('changing the device profile persists through settings', async () => {
    render(<NativeWorkspace />);
    fireEvent.change(screen.getByLabelText('Device'), { target: { value: 'pixel' } });
    await waitFor(() => expect(useWorkspace.getState().settings.browser.devicePreset).toBe('pixel'));
  });
});

describe('Content Inspector with real captured content', () => {
  beforeEach(() => { useWorkspace.setState({ mode: 'captured', captured: [post()], selectedPostId: 'c1' }); });

  it('copies caption and one comment; keeps collected vs reported distinct', async () => {
    render(<NativeWorkspace />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy Caption' }));
    await waitFor(() => expect(written).toContain('My real caption #tag'));
    fireEvent.click(screen.getByRole('tab', { name: 'Comments' }));
    expect(screen.getByText(/2 collected/)).toBeTruthy();
    expect(screen.getByText(/page reports 120/)).toBeTruthy();
    fireEvent.click(screen.getAllByTitle('Copy this comment')[0]!);
    await waitFor(() => expect(written).toContain('@one: First comment'));
  });

  it('exports only ticked comments, honouring capture settings', async () => {
    useWorkspace.setState({ settings: applyPatch(DEFAULT_SETTINGS, { capture: { includeAuthors: false } }) });
    render(<NativeWorkspace />);
    fireEvent.click(screen.getByRole('tab', { name: 'Comments' }));
    fireEvent.click(screen.getAllByLabelText('Select comment')[1]!);
    fireEvent.change(screen.getByLabelText('Scope'), { target: { value: 'selected' } });
    fireEvent.change(screen.getByLabelText('Format'), { target: { value: 'pdf' } });
    fireEvent.click(screen.getByRole('button', { name: /Export PDF/ }));
    await waitFor(() => expect(exported).toHaveLength(1));
    expect(exported[0]!.document.comments).toHaveLength(1);
    expect(exported[0]!.document.caption).toBeUndefined();
    expect(exported[0]!.options?.includeAuthors).toBe(false);
  });

  it('uses the default export format and scope from settings', () => {
    useWorkspace.setState({ settings: applyPatch(DEFAULT_SETTINGS, { export: { defaultFormat: 'md', defaultScope: 'comments' } }) });
    render(<NativeWorkspace />);
    expect((screen.getByLabelText('Format') as HTMLSelectElement).value).toBe('md');
    expect((screen.getByLabelText('Scope') as HTMLSelectElement).value).toBe('comments');
  });
});

describe('Settings page', () => {
  it('has every section the app uses', () => {
    render(<SettingsPage />);
    for (const name of ['General', 'Mobile app & accounts', 'Capture & copy', 'Export', 'Language & AI', 'Privacy & data', 'About']) expect(screen.getByRole('button', { name })).toBeTruthy();
  });

  it('persists a toggle, a select and a slider through the main-process API', async () => {
    render(<SettingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Mobile app & accounts' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Camera and microphone' }));
    await waitFor(() => expect(useWorkspace.getState().settings.browser.allowMicrophoneCamera).toBe(true));
    fireEvent.change(screen.getByLabelText('Device profile'), { target: { value: 'desktop' } });
    await waitFor(() => expect(useWorkspace.getState().settings.browser.devicePreset).toBe('desktop'));
    fireEvent.change(screen.getByLabelText('Zoom'), { target: { value: '120' } });
    await waitFor(() => expect(useWorkspace.getState().settings.browser.zoomPercent).toBe(120));
  });

  it('shows per-platform account status and signs out of one platform', async () => {
    signedIn = true;
    render(<SettingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Mobile app & accounts' }));
    expect((await screen.findAllByText('Signed in on this device')).length).toBe(4);
    fireEvent.click(screen.getAllByRole('button', { name: 'Sign out' })[1]!);
    await waitFor(() => expect(api().browser.clearSession).toHaveBeenCalledWith('tiktok'));
  });

  it('privacy-first defaults are visible and data actions call the main process', async () => {
    render(<SettingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Privacy & data' }));
    expect((screen.getByRole('switch', { name: 'Local-only mode' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('switch', { name: 'Clipboard history' }) as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Delete library' }));
    await waitFor(() => expect(api().app.clearLibrary).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'Clear all sessions' }));
    await waitFor(() => expect(api().app.clearBrowsing).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'Back up…' }));
    await waitFor(() => expect(api().app.backup).toHaveBeenCalled());
  });

  it('does not delete anything when the confirmation is declined', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<SettingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Privacy & data' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete library' }));
    expect(api().app.clearLibrary).not.toHaveBeenCalled();
  });

  it('chooses an export folder and restores defaults', async () => {
    render(<SettingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Export' }));
    fireEvent.click(screen.getByRole('button', { name: 'Choose…' }));
    await waitFor(() => expect(useWorkspace.getState().settings.export.defaultFolder).toBe('D:/Exports'));
    fireEvent.click(screen.getByRole('button', { name: 'General' }));
    fireEvent.click(screen.getByRole('button', { name: 'Restore defaults' }));
    await waitFor(() => expect(useWorkspace.getState().settings.export.defaultFolder).toBe(''));
  });
});
