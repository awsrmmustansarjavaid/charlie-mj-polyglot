import type { PageExtraction, SocialPlatform } from '../../shared-types/src';

/**
 * In-page, user-triggered extractor.
 *
 * IMPORTANT: this function is serialised with `Function.prototype.toString()` and executed inside the
 * official website view, so it must stay SELF-CONTAINED: no imports, no outer-scope references, no helpers.
 *
 * It only reads content already rendered on screen for the signed-in user. It never calls hidden
 * endpoints, never scrolls or clicks automatically, and never claims to have more comments than the
 * page currently shows. Selectors are heuristics: platform markup changes often, so every result carries
 * diagnostics and the UI always keeps screenshot/manual selection as a fallback.
 */
export function extractPostFromDocument(doc: Document, platform: SocialPlatform, pageUrl: string): PageExtraction {
  const text = (el: Element | null | undefined): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const meta = (sel: string): string => doc.querySelector(sel)?.getAttribute('content')?.trim() ?? '';

  const captionSelectors: Record<string, string[]> = {
    instagram: ['article h1', 'article ul > li h1', 'main article div[role="presentation"] h1'],
    tiktok: ['[data-e2e="browse-video-desc"]', '[data-e2e="video-desc"]', 'h1[data-e2e="browse-video-desc"]'],
    facebook: ['[data-ad-preview="message"]', '[data-ad-comet-preview="message"]', 'div[dir="auto"][style*="text-align"]'],
    youtube: ['ytd-watch-metadata #description-inner', '#description-inline-expander', 'ytd-text-inline-expander', '#description'],
    web: ['article', 'main'],
  };
  const authorSelectors: Record<string, string[]> = {
    instagram: ['article header a[role="link"]', 'header a'],
    tiktok: ['[data-e2e="browse-username"]', '[data-e2e="video-author-uniqueid"]'],
    facebook: ['h2 a[role="link"]', 'h3 a[role="link"]'],
    youtube: ['ytd-watch-metadata #owner #channel-name a', '#channel-name a', '#owner-name a'],
    web: [],
  };
  const commentSelectors: Record<string, string[]> = {
    instagram: ['article ul ul li', 'ul > div > li'],
    tiktok: ['[data-e2e="comment-level-1"]', '[class*="DivCommentItemContainer"]'],
    facebook: ['div[role="article"][aria-label*="Comment"]', 'ul > li div[role="article"]'],
    youtube: ['ytd-comment-thread-renderer', 'ytd-comment-view-model'],
    web: [],
  };

  // ---- Caption -------------------------------------------------------------------------------
  let caption = '';
  let captionStrategy = 'none';
  for (const sel of captionSelectors[platform] ?? []) {
    const value = text(doc.querySelector(sel));
    if (value) { caption = value; captionStrategy = `selector:${sel}`; break; }
  }
  if (!caption) {
    const og = meta('meta[property="og:description"]') || meta('meta[name="description"]');
    if (og) { caption = og; captionStrategy = 'meta:description'; }
  }
  if (!caption) { caption = (doc.title ?? '').trim(); captionStrategy = caption ? 'document.title' : 'none'; }

  // ---- Creator -------------------------------------------------------------------------------
  let creator = '';
  for (const sel of authorSelectors[platform] ?? []) {
    const value = text(doc.querySelector(sel)).replace(/^@/, '');
    if (value) { creator = value; break; }
  }

  // ---- Comments (only what is already rendered) ----------------------------------------------
  const comments: { author?: string; text: string; timestamp?: string }[] = [];
  const seen = new Set<string>();
  let commentStrategy = 'none';
  let candidates = 0;
  for (const sel of commentSelectors[platform] ?? []) {
    const nodes = Array.from(doc.querySelectorAll(sel));
    if (!nodes.length) continue;
    candidates = nodes.length;
    commentStrategy = `selector:${sel}`;
    for (const node of nodes) {
      const authorEl = node.querySelector('a[href], [data-e2e="comment-username-1"], #author-text');
      const author = text(authorEl).replace(/^@/, '');
      let body = text(node.querySelector('#content-text, [data-e2e="comment-level-1"] span, span[dir="auto"], span'));
      if (!body) body = text(node);
      if (author && body.startsWith(author)) body = body.slice(author.length).trim();
      const time = node.querySelector('time')?.getAttribute('datetime') ?? undefined;
      const key = `${author}|${body}`;
      if (!body || seen.has(key)) continue;
      seen.add(key);
      comments.push({ author: author || undefined, text: body, timestamp: time });
    }
    if (comments.length) break;
  }

  // ---- Hashtags, media kind, reported total --------------------------------------------------
  const hashtags = Array.from(new Set(caption.match(/#[\p{L}\p{N}_]+/gu) ?? []));
  const mediaKind: 'image' | 'video' | 'text' = doc.querySelector('video') ? 'video' : doc.querySelector('article img, main img') ? 'image' : 'text';
  const totalMatch = (doc.body?.innerText ?? doc.body?.textContent ?? '').match(/(\d[\d,.]*)\s+comments?\b/i);
  const reportedCommentTotal = totalMatch?.[1] ? Number(totalMatch[1].replace(/[,.]/g, '')) || undefined : undefined;

  return {
    platform, url: pageUrl, title: doc.title ?? '', creator: creator || undefined, caption, hashtags,
    comments, reportedCommentTotal, mediaKind,
    diagnostics: { captionStrategy, commentStrategy, commentCandidates: candidates },
    capturedAt: new Date().toISOString(),
  };
}
