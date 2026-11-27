export interface TranslationRequest { text: string; sourceLanguage?: string; targetLanguage: string; }
export interface TranslationResponse { translatedText: string; detectedSourceLanguage?: string; provider: string; }
export interface TranslationProvider { readonly id: string; readonly mode: 'offline' | 'online'; translate(request: TranslationRequest): Promise<TranslationResponse>; }
export class TranslationRegistry { private providers = new Map<string,TranslationProvider>(); register(p:TranslationProvider) { this.providers.set(p.id,p); } get(id:string) { const p=this.providers.get(id); if(!p) throw new Error(`Translation provider not configured: ${id}`); return p; } }
