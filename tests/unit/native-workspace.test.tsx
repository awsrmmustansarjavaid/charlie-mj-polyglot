// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NativeWorkspace } from '../../apps/desktop/src/renderer/src/components/social/NativeWorkspace';
import { useWorkspace } from '../../apps/desktop/src/renderer/src/services/content-service';

const written: string[] = [];
const exported: { document: { comments?: unknown[]; caption?: string }; format: string; scope: string }[] = [];

beforeEach(() => {
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  written.length = 0; exported.length = 0;
  (globalThis as unknown as { window: Window }).window.polyglot = {
    browser: { open: vi.fn(async () => ({ platform: 'instagram', url: '', title: '' })), setBounds: vi.fn(async () => true), navigate: vi.fn(), back: vi.fn(), forward: vi.fn(), refresh: vi.fn(), currentUrl: vi.fn(async () => ''), close: vi.fn(), capturePost: vi.fn(), captureScreenshot: vi.fn() },
    exporter: { save: vi.fn(async (input: never) => { exported.push(input); return { saved: true, path: 'C:/x/out.docx' }; }) },
    library: { savePost: vi.fn(async () => true), list: vi.fn(async () => []), remove: vi.fn(async () => true) },
    clipboard: { writeText: vi.fn(async (t: string) => { written.push(t); return true; }) },
  } as never;
  useWorkspace.setState({ section: 'Social Workspace', platform: 'instagram', mode: 'native', captured: [], library: [], showSamples: true, selectedPostId: null, selectedCommentIds: [] });
});
afterEach(cleanup);

describe('Native Social Workspace', () => {
  it('labels preview content as SAMPLE and never as real account data', () => {
    render(<NativeWorkspace />);
    expect(screen.getAllByText('SAMPLE').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/not from your account|SAMPLE content/i).length).toBeGreaterThan(0);
  });

  it('shows an honest empty state when samples are off and nothing is captured', () => {
    useWorkspace.setState({ showSamples: false });
    render(<NativeWorkspace />);
    expect(screen.getByText(/No Instagram posts yet/)).toBeTruthy();
    expect(screen.getByText(/never invented account data/)).toBeTruthy();
  });

  it('switches platform workspaces', () => {
    render(<NativeWorkspace />);
    fireEvent.click(screen.getByRole('tab', { name: /TikTok/ }));
    expect(useWorkspace.getState().platform).toBe('tiktok');
    expect(screen.getByText('For You')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /YouTube/ }));
    expect(screen.getByText(/Transcripts come from/)).toBeTruthy();
  });

  it('copies a caption and an individual comment through the clipboard bridge', async () => {
    render(<NativeWorkspace />);
    const first = useWorkspace.getState().visiblePosts('instagram')[0]!;
    fireEvent.click(screen.getAllByText('Caption')[0]!);
    await waitFor(() => expect(written).toContain(first.caption));
    useWorkspace.getState().selectPost(first.id);
    fireEvent.click(screen.getByRole('tab', { name: 'Comments' }));
    expect(screen.getByText(/3 collected/)).toBeTruthy();
    fireEvent.click(screen.getAllByTitle('Copy this comment')[0]!);
    await waitFor(() => expect(written.some((t) => t.startsWith('@user_one: Amazing photography!'))).toBe(true));
  });

  it('keeps collected vs reported comment counts distinct', () => {
    useWorkspace.setState({ captured: [{ ...useWorkspace.getState().visiblePosts('instagram')[0]!, id: 'c1', url: 'https://x/1', source: 'capture', commentStats: { collected: 3, reportedTotal: 120 } }], showSamples: false });
    useWorkspace.getState().selectPost('c1');
    render(<NativeWorkspace />);
    fireEvent.click(screen.getByRole('tab', { name: 'Comments' }));
    expect(screen.getByText(/3 collected/)).toBeTruthy();
    expect(screen.getByText(/page reports 120/)).toBeTruthy();
    expect(screen.getByText(/never counted as collected/)).toBeTruthy();
  });

  it('exports only the ticked comments for the Selected scope', async () => {
    render(<NativeWorkspace />);
    const first = useWorkspace.getState().visiblePosts('instagram')[0]!;
    useWorkspace.getState().selectPost(first.id);
    fireEvent.click(screen.getByRole('tab', { name: 'Comments' }));
    fireEvent.click(screen.getAllByLabelText('Select comment')[1]!);
    fireEvent.change(screen.getByLabelText('Scope'), { target: { value: 'selected' } });
    fireEvent.change(screen.getByLabelText('Format'), { target: { value: 'pdf' } });
    fireEvent.click(screen.getByRole('button', { name: /Export PDF/ }));
    await waitFor(() => expect(exported).toHaveLength(1));
    expect(exported[0]!.format).toBe('pdf');
    expect(exported[0]!.document.comments).toHaveLength(1);
    expect(exported[0]!.document.caption).toBeUndefined();
  });

  it('refuses a Selected-scope export when nothing is ticked', async () => {
    render(<NativeWorkspace />);
    useWorkspace.getState().selectPost(useWorkspace.getState().visiblePosts('instagram')[0]!.id);
    await useWorkspace.getState().exportSelected('docx', 'selected', {});
    expect(exported).toHaveLength(0);
    expect(useWorkspace.getState().notice).toMatch(/Tick at least one comment/);
  });

  it('hides the website overlay when leaving Official-website mode', async () => {
    useWorkspace.setState({ mode: 'website' });
    const { unmount } = render(<NativeWorkspace />);
    await waitFor(() => expect(window.polyglot.browser.open).toHaveBeenCalledWith('instagram', 'https://www.instagram.com/'));
    unmount();
    expect(window.polyglot.browser.setBounds).toHaveBeenLastCalledWith(expect.objectContaining({ visible: false }));
  });
});
