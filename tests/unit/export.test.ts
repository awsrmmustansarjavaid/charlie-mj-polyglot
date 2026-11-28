import { describe, expect, it } from 'vitest';
import { unzipSync, strFromU8 } from 'fflate';
import { buildExportFileName, isRtlText, renderExport, sanitizeFileName, toCsv, toHtml, toJson, toMarkdown, toTxt, type ExportDocument } from '../../packages/export/src';

const doc: ExportDocument = {
  title: 'Test Post',
  platform: 'instagram',
  creator: '@demo',
  url: 'https://instagram.com/p/example',
  capturedAt: '2026-11-27T10:00:00Z',
  caption: 'Hello world',
  hashtags: ['#hello', '#world'],
  comments: [
    { author: 'user1', text: 'Nice post', timestamp: '2h' },
    { author: 'user2', text: 'سلام دنیا' },
    { author: 'evil', text: '=HYPERLINK("http://x","click")' },
    { author: 'multi', text: 'line one\nline, two "quoted"' },
  ],
  originalText: 'Merhaba dünya',
  translatedText: 'Hello world',
};

describe('RTL detection', () => {
  it('detects Urdu, Arabic and Persian', () => {
    expect(isRtlText('سلام دنیا')).toBe(true);
    expect(isRtlText('مرحبا بالعالم')).toBe(true);
    expect(isRtlText('سلام دنیا Hello')).toBe(true);
  });
  it('treats Latin-first text as LTR', () => {
    expect(isRtlText('Hello سلام')).toBe(false);
    expect(isRtlText('123 …')).toBe(false);
  });
});

describe('TXT / Markdown', () => {
  it('formats markdown with caption and comments', () => {
    const out = toMarkdown(doc);
    expect(out).toContain('## Caption');
    expect(out).toContain('**@user1**');
    expect(out).toContain('Comments (4)');
  });
  it('keeps RTL characters in text export and uses CRLF', () => {
    const out = toTxt(doc);
    expect(out).toContain('سلام دنیا');
    expect(out).toContain('\r\n');
  });
  it('honours author, timestamp and hashtag options', () => {
    const out = toTxt(doc, { includeAuthors: false, includeTimestamps: true, includeHashtags: false });
    expect(out).not.toContain('@user1');
    expect(out).toContain('[2h]');
    expect(out).not.toContain('#hello');
  });
  it('omits metadata when requested', () => {
    expect(toMarkdown(doc, { includeMetadata: false })).not.toContain('instagram.com');
  });
});

describe('CSV', () => {
  it('quotes commas, quotes and newlines (RFC 4180)', () => {
    const out = toCsv(doc);
    expect(out).toContain('"line one\nline, two ""quoted"""');
  });
  it('neutralises spreadsheet formula injection', () => {
    expect(toCsv(doc)).toContain("'=HYPERLINK");
  });
  it('writes one row per comment plus caption', () => {
    const rows = toCsv(doc, { includeAuthors: false }).trim().split('\r\n');
    expect(rows[0]).toBe('index,type,text');
  });
});

describe('JSON and HTML', () => {
  it('produces parseable JSON with schema marker', () => {
    const parsed = JSON.parse(toJson(doc));
    expect(parsed.schema).toBe('charlie-mj-polyglot/export@1');
    expect(parsed.comments).toHaveLength(4);
  });
  it('escapes HTML and sets per-paragraph direction', () => {
    const html = toHtml({ ...doc, caption: '<script>alert(1)</script> سلام' });
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('dir="ltr"');
  });
});

describe('DOCX', () => {
  it('produces a valid zip with RTL paragraphs and Arabic font', async () => {
    const file = await renderExport(doc, 'docx');
    expect(file.extension).toBe('docx');
    const files = unzipSync(file.data);
    const xml = strFromU8(files['word/document.xml']!);
    expect(xml).toContain('Test Post');
    expect(xml).toContain('سلام دنیا');
    expect(xml).toContain('<w:bidi');
    expect(xml).toContain('<w:rtl');
    expect(xml).toContain('Noto Naskh Arabic');
  });
});

describe('renderExport', () => {
  it('prefixes a UTF-8 BOM for TXT and CSV only', async () => {
    const txt = await renderExport(doc, 'txt');
    expect([...txt.data.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const md = await renderExport(doc, 'md');
    expect(md.data[0]).not.toBe(0xef);
    const noBom = await renderExport(doc, 'csv', { utf8Bom: false });
    expect(noBom.data[0]).not.toBe(0xef);
  });
});

describe('file names', () => {
  it('sanitizes Windows-illegal characters and reserved names', () => {
    expect(sanitizeFileName('a<b>:c/d\\e|f?g*h')).toBe('a_b__c_d_e_f_g_h');
    expect(sanitizeFileName('CON')).toBe('export');
    expect(sanitizeFileName('name. ')).toBe('name');
  });
  it('builds platform_creator_date names', () => {
    expect(buildExportFileName({ platform: 'instagram', creator: '@example_user', date: '2026-11-27T00:00:00Z' })).toBe('instagram_example_user_2026-11-27');
  });
});
