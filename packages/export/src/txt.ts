import type { ExportDocument } from './model';
export function toTxt(doc: ExportDocument): string {
  const lines=[doc.title,'='.repeat(doc.title.length)];
  if(doc.platform) lines.push(`Platform: ${doc.platform}`); if(doc.creator) lines.push(`Creator: ${doc.creator}`); if(doc.url) lines.push(`URL: ${doc.url}`); if(doc.capturedAt) lines.push(`Captured: ${doc.capturedAt}`);
  if(doc.caption) lines.push('','CAPTION',doc.caption); if(doc.hashtags?.length) lines.push('','HASHTAGS',doc.hashtags.join(' '));
  if(doc.comments?.length) { lines.push('','COMMENTS'); doc.comments.forEach((c,i)=>lines.push(`${i+1}. ${c.author?`@${c.author} — `:''}${c.text}`)); }
  if(doc.originalText) lines.push('','ORIGINAL TEXT',doc.originalText); if(doc.translatedText) lines.push('','TRANSLATION',doc.translatedText);
  return lines.join('\r\n');
}
