// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { extractPostFromDocument } from '../../packages/content-extractor/src/page-extractor';

function load(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('page extractor', () => {
  it('extracts an Instagram-style post with only the comments that are rendered', () => {
    const doc = load(`<html><head><title>Post</title></head><body><article>
      <header><a role="link" href="/example_user/">example_user</a></header>
      <ul><li><h1>Exploring new cultures 🌍 #Travel #Languages</h1></li>
        <ul><li><a href="/user_one/">user_one</a><span>Amazing photography!</span></li>
            <li><a href="/user_two/">user_two</a><span>سلام دنیا</span></li></ul></ul>
      <img src="x.jpg"></article>12 comments</body></html>`);
    const out = extractPostFromDocument(doc, 'instagram', 'https://www.instagram.com/p/abc/');
    expect(out.creator).toBe('example_user');
    expect(out.caption).toContain('Exploring new cultures');
    expect(out.hashtags).toEqual(['#Travel', '#Languages']);
    expect(out.comments).toHaveLength(2);
    expect(out.comments[1]?.text).toBe('سلام دنیا');
    expect(out.mediaKind).toBe('image');
    expect(out.reportedCommentTotal).toBe(12);
    // Honesty: collected count (2) is distinct from what the page reports (12).
    expect(out.comments.length).toBeLessThan(out.reportedCommentTotal ?? 0);
  });

  it('falls back to meta description and reports it in diagnostics', () => {
    const doc = load('<html><head><title>T</title><meta property="og:description" content="Fallback caption #tag"></head><body></body></html>');
    const out = extractPostFromDocument(doc, 'tiktok', 'https://www.tiktok.com/@a/video/1');
    expect(out.caption).toBe('Fallback caption #tag');
    expect(out.diagnostics.captionStrategy).toBe('meta:description');
    expect(out.comments).toEqual([]);
    expect(out.diagnostics.commentStrategy).toBe('none');
  });

  it('de-duplicates comments and detects video', () => {
    const doc = load(`<body><video></video>
      <ytd-comment-thread-renderer><a href="/c/a">a</a><span id="content-text">Great</span></ytd-comment-thread-renderer>
      <ytd-comment-thread-renderer><a href="/c/a">a</a><span id="content-text">Great</span></ytd-comment-thread-renderer></body>`);
    const out = extractPostFromDocument(doc, 'youtube', 'https://www.youtube.com/watch?v=1');
    expect(out.comments).toHaveLength(1);
    expect(out.mediaKind).toBe('video');
  });

  it('survives serialisation (it is injected as source text into the website view)', () => {
    const src = extractPostFromDocument.toString();
    const rebuilt = new Function(`return (${src})`)() as typeof extractPostFromDocument;
    const doc = load('<head><title>Hi</title></head><body></body>');
    expect(rebuilt(doc, 'web', 'https://example.com/').title).toBe('Hi');
  });
});
