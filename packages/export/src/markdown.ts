import { type ExportDocument, type ExportOptions, resolveOptions } from './model';

/** Markdown export: headings, blockquotes for comments, hashtag line. */
export function toMarkdown(doc: ExportDocument, partial?: Partial<ExportOptions>): string {
  const o = resolveOptions(partial);
  const out: string[] = [`# ${doc.title}`];
  if (o.includeMetadata) {
    if (doc.platform) out.push(`**Platform:** ${doc.platform}  `);
    if (doc.creator) out.push(`**Creator:** ${doc.creator}  `);
    if (doc.url) out.push(`**URL:** ${doc.url}  `);
    if (doc.capturedAt) out.push(`**Captured:** ${doc.capturedAt}  `);
  }
  if (doc.caption) out.push('', '## Caption', '', doc.caption);
  if (o.includeHashtags && doc.hashtags?.length) out.push('', `**Hashtags:** ${doc.hashtags.join(' ')}`);
  if (doc.comments?.length) {
    out.push('', `## Comments (${doc.comments.length})`);
    for (const c of doc.comments) {
      const author = o.includeAuthors && c.author ? `**@${c.author.replace(/^@/, '')}** — ` : '';
      const time = o.includeTimestamps && c.timestamp ? ` _(${c.timestamp})_` : '';
      out.push('', `> ${author}${c.text.replace(/\r?\n/g, '\n> ')}${time}`);
    }
  }
  if (doc.originalText) out.push('', '## Original text', '', doc.originalText);
  if (doc.translatedText) out.push('', '## Translation', '', doc.translatedText);
  out.push('', '---', '_Captured locally using Charlie MJ Polyglot_');
  return out.join('\n') + '\n';
}
