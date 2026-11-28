import { toCsv } from './csv';
import { toDocx } from './docx';
import { toHtml } from './html';
import { toJson } from './json';
import { toMarkdown } from './markdown';
import { type ExportDocument, type ExportFormat, type ExportOptions, type ExportedFile, resolveOptions } from './model';
import { toTxt } from './txt';

export * from './model';
export * from './rtl';
export * from './filename';
export { toTxt } from './txt';
export { toMarkdown } from './markdown';
export { toCsv } from './csv';
export { toJson } from './json';
export { toHtml, toPdfHtml, escapeHtml } from './html';
export { toDocx } from './docx';

const encoder = new TextEncoder();
const BOM = new Uint8Array([0xef, 0xbb, 0xbf]);

function withBom(text: string, bom: boolean): Uint8Array {
  const body = encoder.encode(text);
  if (!bom) return body;
  const out = new Uint8Array(BOM.length + body.length);
  out.set(BOM, 0);
  out.set(body, BOM.length);
  return out;
}

/**
 * Render a document to bytes for every format except PDF.
 * PDF needs a Chromium print engine, so the desktop main process prints `toPdfHtml(doc)`.
 */
export async function renderExport(doc: ExportDocument, format: Exclude<ExportFormat, 'pdf'>, partial?: Partial<ExportOptions>): Promise<ExportedFile> {
  const o = resolveOptions(partial);
  switch (format) {
    case 'txt': return { data: withBom(toTxt(doc, o), o.utf8Bom), mimeType: 'text/plain;charset=utf-8', extension: 'txt' };
    case 'md': return { data: withBom(toMarkdown(doc, o), false), mimeType: 'text/markdown;charset=utf-8', extension: 'md' };
    case 'csv': return { data: withBom(toCsv(doc, o), o.utf8Bom), mimeType: 'text/csv;charset=utf-8', extension: 'csv' };
    case 'json': return { data: withBom(toJson(doc, o), false), mimeType: 'application/json', extension: 'json' };
    case 'html': return { data: withBom(toHtml(doc, o), false), mimeType: 'text/html;charset=utf-8', extension: 'html' };
    case 'docx': return { data: await toDocx(doc, o), mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', extension: 'docx' };
  }
}
