import type { ExportDocument } from './model';
export function toMarkdown(doc: ExportDocument): string {
  const out=[`# ${doc.title}`]; if(doc.platform) out.push(`**Platform:** ${doc.platform}`); if(doc.creator) out.push(`**Creator:** ${doc.creator}`); if(doc.url) out.push(`**URL:** ${doc.url}`); if(doc.capturedAt) out.push(`**Captured:** ${doc.capturedAt}`);
  if(doc.caption) out.push('','## Caption',doc.caption); if(doc.hashtags?.length) out.push('','**Hashtags:** '+doc.hashtags.join(' '));
  if(doc.comments?.length) { out.push('','## Comments'); doc.comments.forEach(c=>out.push('',`> ${c.author?`**@${c.author}** — `:''}${c.text}`)); }
  if(doc.originalText) out.push('','## Original text','',doc.originalText); if(doc.translatedText) out.push('','## Translation','',doc.translatedText);
  return out.join('\n')+'\n';
}
