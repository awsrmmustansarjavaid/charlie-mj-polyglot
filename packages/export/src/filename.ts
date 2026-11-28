const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/** Make a string safe as a Windows/macOS/Linux file name (without extension). */
export function sanitizeFileName(input: string, fallback = 'export'): string {
  const cleaned = input
    .normalize('NFC')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/[. ]+$/g, '')
    .trim()
    .slice(0, 120);
  if (!cleaned || RESERVED.test(cleaned)) return fallback;
  return cleaned;
}

/** Build `platform_creator_date` style names, e.g. `instagram_example_user_2026-11-27`. */
export function buildExportFileName(parts: { platform?: string; creator?: string; title?: string; date?: string }): string {
  const date = (parts.date ?? new Date().toISOString()).slice(0, 10);
  const pieces = [parts.platform, parts.creator?.replace(/^@/, ''), parts.title && !parts.platform ? parts.title : undefined, date]
    .filter((p): p is string => Boolean(p));
  return sanitizeFileName(pieces.join('_'), `polyglot_${date}`);
}
