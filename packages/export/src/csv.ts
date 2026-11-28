import { type ExportDocument, type ExportOptions, resolveOptions } from './model';

/**
 * Neutralise spreadsheet formula injection: cells that begin with = + - @ are
 * prefixed with an apostrophe so Excel never evaluates user-supplied comments.
 */
function guard(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

function cell(value: string | number | undefined): string {
  const text = guard(String(value ?? ''));
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** One row per comment (RFC 4180). The caption is row 0 so nothing is lost. */
export function toCsv(doc: ExportDocument, partial?: Partial<ExportOptions>): string {
  const o = resolveOptions(partial);
  const header = ['index', 'type', ...(o.includeAuthors ? ['author'] : []), ...(o.includeTimestamps ? ['timestamp'] : []), 'text'];
  const rows: string[][] = [header];
  const build = (index: number, type: string, author: string | undefined, ts: string | undefined, text: string): string[] => [
    String(index),
    type,
    ...(o.includeAuthors ? [author ?? ''] : []),
    ...(o.includeTimestamps ? [ts ?? ''] : []),
    text,
  ];
  if (doc.caption) rows.push(build(0, 'caption', doc.creator, doc.capturedAt, doc.caption));
  (doc.comments ?? []).forEach((c, i) => rows.push(build(i + 1, 'comment', c.author, c.timestamp, c.text)));
  if (doc.originalText) rows.push(build(0, 'original', undefined, undefined, doc.originalText));
  if (doc.translatedText) rows.push(build(0, 'translation', undefined, undefined, doc.translatedText));
  return rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
