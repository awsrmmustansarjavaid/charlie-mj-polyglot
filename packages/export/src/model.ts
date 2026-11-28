/** One comment inside an exported post. */
export interface ExportComment {
  author?: string;
  text: string;
  timestamp?: string;
}

/**
 * Normalized document model. Every exporter renders this same structure,
 * so a new format never needs to know where the content came from
 * (browser capture, OCR, translation or the library).
 */
export interface ExportDocument {
  title: string;
  platform?: string;
  url?: string;
  creator?: string;
  capturedAt?: string;
  caption?: string;
  hashtags?: string[];
  comments?: ExportComment[];
  originalText?: string;
  translatedText?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
}

export type ExportFormat = 'txt' | 'md' | 'docx' | 'pdf' | 'csv' | 'json' | 'html';

/** User-selectable export options (see blueprint section 5). */
export interface ExportOptions {
  includeAuthors: boolean;
  includeTimestamps: boolean;
  includeHashtags: boolean;
  includeMetadata: boolean;
  /** Add a UTF-8 BOM to TXT/CSV so Windows Notepad and Excel detect Unicode. */
  utf8Bom: boolean;
}

export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
  includeAuthors: true,
  includeTimestamps: false,
  includeHashtags: true,
  includeMetadata: true,
  utf8Bom: true,
};

export function resolveOptions(partial?: Partial<ExportOptions>): ExportOptions {
  return { ...DEFAULT_EXPORT_OPTIONS, ...partial };
}

export interface ExportedFile {
  data: Uint8Array;
  mimeType: string;
  extension: string;
}
