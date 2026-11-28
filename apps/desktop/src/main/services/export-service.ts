import { BrowserWindow, app, dialog, ipcMain } from 'electron';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { buildExportFileName, renderExport, toPdfHtml, type ExportDocument, type ExportFormat } from '../../../../../packages/export/src';
import { recordExportJob } from './database-service';
import { getSettings } from './settings-service';

const DocSchema = z.object({
  title: z.string().min(1).max(500),
  platform: z.string().max(40).optional(), url: z.string().max(2000).optional(), creator: z.string().max(200).optional(),
  capturedAt: z.string().max(60).optional(), caption: z.string().max(100_000).optional(),
  hashtags: z.array(z.string().max(200)).max(500).optional(),
  comments: z.array(z.object({ author: z.string().max(200).optional(), text: z.string().max(50_000), timestamp: z.string().max(80).optional() })).max(20_000).optional(),
  originalText: z.string().max(500_000).optional(), translatedText: z.string().max(500_000).optional(),
  sourceLanguage: z.string().max(20).optional(), targetLanguage: z.string().max(20).optional(),
});
const InputSchema = z.object({
  document: DocSchema,
  format: z.enum(['txt', 'md', 'docx', 'pdf', 'csv', 'json', 'html']),
  scope: z.string().max(60).default('post'),
  options: z.object({ includeAuthors: z.boolean(), includeTimestamps: z.boolean(), includeHashtags: z.boolean(), includeMetadata: z.boolean(), utf8Bom: z.boolean() }).partial().optional(),
});

const FILTERS: Record<ExportFormat, { name: string; extensions: string[] }> = {
  txt: { name: 'Text', extensions: ['txt'] }, md: { name: 'Markdown', extensions: ['md'] }, docx: { name: 'Word document', extensions: ['docx'] },
  pdf: { name: 'PDF document', extensions: ['pdf'] }, csv: { name: 'CSV spreadsheet', extensions: ['csv'] }, json: { name: 'JSON', extensions: ['json'] }, html: { name: 'HTML page', extensions: ['html'] },
};

/** Print HTML to PDF in a hidden, script-disabled Chromium window (best Arabic/Urdu shaping available). */
async function htmlToPdf(html: string): Promise<Buffer> {
  const win = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, javascript: false } });
  try {
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    return await win.webContents.printToPDF({ printBackground: true, pageSize: getSettings().export.pdfPageSize, preferCSSPageSize: true });
  } finally { win.destroy(); }
}

export function registerExportIpc(): void {
  ipcMain.handle('export:save', async (event, raw: unknown) => {
    const { document, format, scope, options } = InputSchema.parse(raw);
    const doc = document as ExportDocument;
    const parent = BrowserWindow.fromWebContents(event.sender) ?? undefined;
    const base = buildExportFileName({ platform: doc.platform, creator: doc.creator, title: doc.title, date: doc.capturedAt });
    const dialogOptions = { title: `Export as ${format.toUpperCase()}`, defaultPath: join(getSettings().export.defaultFolder || app.getPath('documents'), `${base}.${format}`), filters: [FILTERS[format]] };
    const result = parent ? await dialog.showSaveDialog(parent, dialogOptions) : await dialog.showSaveDialog(dialogOptions);
    if (result.canceled || !result.filePath) return { saved: false as const };
    try {
      const data = format === 'pdf' ? await htmlToPdf(toPdfHtml(doc, options)) : (await renderExport(doc, format, { utf8Bom: getSettings().export.utf8Bom, ...options })).data;
      await writeFile(result.filePath, data);
      recordExportJob(format, scope, result.filePath, 'done');
      return { saved: true as const, path: result.filePath };
    } catch (error) {
      recordExportJob(format, scope, result.filePath, 'failed');
      throw error;
    }
  });
}
