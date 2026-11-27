export interface ExportComment { author?: string; text: string; timestamp?: string; }
export interface ExportDocument { title: string; platform?: string; url?: string; creator?: string; capturedAt?: string; caption?: string; hashtags?: string[]; comments?: ExportComment[]; originalText?: string; translatedText?: string; sourceLanguage?: string; targetLanguage?: string; }
