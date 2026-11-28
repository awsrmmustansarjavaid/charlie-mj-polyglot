import { type ExportDocument, type ExportOptions, resolveOptions } from './model';
import { textDirection } from './rtl';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Paragraph with its own base direction so mixed Urdu/English posts render correctly. */
function block(tag: string, text: string, cls = ''): string {
  const dir = textDirection(text);
  return `<${tag} dir="${dir}"${cls ? ` class="${cls}"` : ''}>${escapeHtml(text).replace(/\r?\n/g, '<br>')}</${tag}>`;
}

const CSS = `
@page { size: A4; margin: 18mm 16mm; }
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", "Noto Sans", "Noto Naskh Arabic", "Noto Nastaliq Urdu", "Arial", sans-serif; color: #1c1b2e; line-height: 1.6; margin: 0; }
header.brand { display: flex; align-items: center; gap: 12px; border-bottom: 3px solid #7c4dff; padding-bottom: 10px; margin-bottom: 18px; }
.mark { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg,#3b2a8f,#7c4dff); color: #fff; font-weight: 800; display: grid; place-items: center; }
.brand b { color: #3b2a8f; letter-spacing: .5px; display: block; }
.brand span { color: #14b8a6; letter-spacing: 4px; font-size: 11px; font-weight: 600; }
h1 { font-size: 22px; margin: 0 0 8px; color: #3b2a8f; }
h2 { font-size: 15px; letter-spacing: 1px; text-transform: uppercase; color: #3b2a8f; border-bottom: 1px solid #e3e0f5; padding-bottom: 4px; margin-top: 22px; }
dl.meta { display: grid; grid-template-columns: max-content 1fr; gap: 2px 12px; font-size: 12px; color: #55536f; }
dl.meta dt { font-weight: 600; } dl.meta dd { margin: 0; word-break: break-all; }
.comment { border-inline-start: 3px solid #14b8a6; padding: 6px 10px; margin: 8px 0; background: #f7f6fd; break-inside: avoid; }
.comment .who { font-weight: 600; color: #3b2a8f; font-size: 12px; } .comment .when { color: #77759a; font-size: 11px; }
.tags { color: #0f766e; }
footer { margin-top: 28px; padding-top: 8px; border-top: 1px solid #e3e0f5; font-size: 11px; color: #77759a; }
p, blockquote { margin: 6px 0; }
`;

/** Self-contained HTML. The PDF exporter prints this exact document. */
export function toHtml(doc: ExportDocument, partial?: Partial<ExportOptions>): string {
  const o = resolveOptions(partial);
  const parts: string[] = [];
  parts.push('<header class="brand"><div class="mark">MJ</div><div class="brand"><b>CHARLIE MJ</b><span>POLYGLOT</span></div></header>');
  parts.push(block('h1', doc.title));
  if (o.includeMetadata) {
    const meta: [string, string | undefined][] = [['Platform', doc.platform], ['Creator', doc.creator], ['URL', doc.url], ['Captured', doc.capturedAt]];
    const rows = meta.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${escapeHtml(v as string)}</dd>`).join('');
    if (rows) parts.push(`<dl class="meta">${rows}</dl>`);
  }
  if (doc.caption) parts.push('<h2>Caption</h2>', block('p', doc.caption));
  if (o.includeHashtags && doc.hashtags?.length) parts.push(block('p', doc.hashtags.join(' '), 'tags'));
  if (doc.comments?.length) {
    parts.push(`<h2>Comments (${doc.comments.length})</h2>`);
    for (const c of doc.comments) {
      const who = o.includeAuthors && c.author ? `<span class="who">@${escapeHtml(c.author.replace(/^@/, ''))}</span> ` : '';
      const when = o.includeTimestamps && c.timestamp ? `<span class="when">${escapeHtml(c.timestamp)}</span>` : '';
      parts.push(`<div class="comment">${who}${when}${block('p', c.text)}</div>`);
    }
  }
  if (doc.originalText) parts.push('<h2>Original text</h2>', block('p', doc.originalText));
  if (doc.translatedText) parts.push('<h2>Translation</h2>', block('p', doc.translatedText));
  parts.push('<footer>Captured locally using Charlie MJ Polyglot</footer>');
  return `<!doctype html>\n<html lang="${escapeHtml(doc.sourceLanguage ?? 'en')}"><head><meta charset="utf-8"><title>${escapeHtml(doc.title)}</title><style>${CSS}</style></head><body>${parts.join('\n')}</body></html>`;
}

/** PDF is produced by printing this HTML in Electron (best Arabic-script shaping). */
export const toPdfHtml = toHtml;
