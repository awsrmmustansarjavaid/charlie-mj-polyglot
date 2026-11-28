import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { type ExportDocument, type ExportOptions, resolveOptions } from './model';
import { isRtlText } from './rtl';

const LATIN_FONT = 'Calibri';
const ARABIC_FONT = 'Noto Naskh Arabic';

/** Paragraph whose base direction, alignment and run properties follow the text's script. */
function para(text: string, opts: { bold?: boolean; size?: number; directionOf?: string } = {}): Paragraph {
  const rtl = isRtlText(opts.directionOf ?? text);
  return new Paragraph({
    bidirectional: rtl,
    alignment: rtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
    spacing: { after: 120 },
    children: text.split(/\r?\n/).flatMap((line, i) => [
      new TextRun({ text: line, rightToLeft: rtl, bold: opts.bold, size: opts.size, font: { ascii: LATIN_FONT, hAnsi: LATIN_FONT, eastAsia: LATIN_FONT, cs: ARABIC_FONT }, break: i > 0 ? 1 : 0 }),
    ]),
  });
}

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel]): Paragraph {
  return new Paragraph({ text, heading: level, spacing: { before: 240, after: 100 } });
}

export async function toDocx(doc: ExportDocument, partial?: Partial<ExportOptions>): Promise<Uint8Array> {
  const o = resolveOptions(partial);
  const children: Paragraph[] = [
    new Paragraph({ children: [new TextRun({ text: 'CHARLIE MJ ', bold: true, color: '3B2A8F', size: 24 }), new TextRun({ text: 'POLYGLOT', color: '14B8A6', size: 24, characterSpacing: 60 })] }),
    new Paragraph({ text: doc.title, heading: HeadingLevel.TITLE }),
  ];
  if (o.includeMetadata) {
    const meta: [string, string | undefined][] = [['Platform', doc.platform], ['Creator', doc.creator], ['URL', doc.url], ['Captured', doc.capturedAt]];
    for (const [k, v] of meta) if (v) children.push(para(`${k}: ${v}`, { size: 20 }));
  }
  if (doc.caption) children.push(heading('Caption', HeadingLevel.HEADING_1), para(doc.caption));
  if (o.includeHashtags && doc.hashtags?.length) children.push(para(doc.hashtags.join(' ')));
  if (doc.comments?.length) {
    children.push(heading(`Comments (${doc.comments.length})`, HeadingLevel.HEADING_1));
    doc.comments.forEach((c, i) => {
      const author = o.includeAuthors && c.author ? `@${c.author.replace(/^@/, '')}: ` : '';
      const time = o.includeTimestamps && c.timestamp ? ` [${c.timestamp}]` : '';
      children.push(para(`${i + 1}. ${author}${c.text}${time}`, { directionOf: c.text }));
    });
  }
  if (doc.originalText) children.push(heading('Original text', HeadingLevel.HEADING_1), para(doc.originalText));
  if (doc.translatedText) children.push(heading('Translation', HeadingLevel.HEADING_1), para(doc.translatedText));
  children.push(para('Captured locally using Charlie MJ Polyglot', { size: 18 }));
  return Packer.toBuffer(new Document({ creator: 'Charlie MJ Polyglot', title: doc.title, sections: [{ children }] }));
}
