import { type ExportDocument, type ExportOptions, resolveOptions } from './model';

/** Plain-text export. CRLF line endings keep Windows Notepad happy. */
export function toTxt(doc: ExportDocument, partial?: Partial<ExportOptions>): string {
  const o = resolveOptions(partial);
  const lines: string[] = [doc.title, '='.repeat(Math.max(3, doc.title.length))];
  if (o.includeMetadata) {
    if (doc.platform) lines.push(`Platform: ${doc.platform}`);
    if (doc.creator) lines.push(`Creator: ${doc.creator}`);
    if (doc.url) lines.push(`URL: ${doc.url}`);
    if (doc.capturedAt) lines.push(`Captured: ${doc.capturedAt}`);
  }
  if (doc.caption) lines.push('', 'CAPTION', doc.caption);
  if (o.includeHashtags && doc.hashtags?.length) lines.push('', 'HASHTAGS', doc.hashtags.join(' '));
  if (doc.comments?.length) {
    lines.push('', `COMMENTS (${doc.comments.length})`);
    doc.comments.forEach((c, i) => {
      const author = o.includeAuthors && c.author ? `@${c.author.replace(/^@/, '')} — ` : '';
      const time = o.includeTimestamps && c.timestamp ? ` [${c.timestamp}]` : '';
      lines.push(`${i + 1}. ${author}${c.text}${time}`);
    });
  }
  if (doc.originalText) lines.push('', 'ORIGINAL TEXT', doc.originalText);
  if (doc.translatedText) lines.push('', 'TRANSLATION', doc.translatedText);
  lines.push('', '— Captured locally using Charlie MJ Polyglot');
  return lines.join('\r\n') + '\r\n';
}
