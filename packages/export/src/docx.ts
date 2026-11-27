import { Document, Packer, Paragraph, HeadingLevel } from 'docx';
import type { ExportDocument } from './model';
export async function toDocx(doc: ExportDocument): Promise<Uint8Array> {
  const paragraphs=[new Paragraph({text:doc.title,heading:HeadingLevel.TITLE})];
  for(const [label,value] of [['Platform',doc.platform],['Creator',doc.creator],['URL',doc.url],['Captured',doc.capturedAt]] as const) if(value) paragraphs.push(new Paragraph({text:`${label}: ${value}`}));
  if(doc.caption) paragraphs.push(new Paragraph({text:'Caption',heading:HeadingLevel.HEADING_1}),new Paragraph(doc.caption));
  if(doc.hashtags?.length) paragraphs.push(new Paragraph({text:'Hashtags',heading:HeadingLevel.HEADING_2}),new Paragraph(doc.hashtags.join(' ')));
  if(doc.comments?.length) { paragraphs.push(new Paragraph({text:'Comments',heading:HeadingLevel.HEADING_1})); for(const c of doc.comments) paragraphs.push(new Paragraph({text:`${c.author?`@${c.author} — `:''}${c.text}`})); }
  if(doc.originalText) paragraphs.push(new Paragraph({text:'Original text',heading:HeadingLevel.HEADING_1}),new Paragraph(doc.originalText));
  if(doc.translatedText) paragraphs.push(new Paragraph({text:'Translation',heading:HeadingLevel.HEADING_1}),new Paragraph(doc.translatedText));
  return Packer.toBuffer(new Document({sections:[{properties:{},children:paragraphs}]}));
}
