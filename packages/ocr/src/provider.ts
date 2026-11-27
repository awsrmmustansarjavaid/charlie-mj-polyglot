export interface OcrInput { imagePath: string; languageHints: string[]; }
export interface OcrOutput { text: string; language?: string; confidence?: number; blocks?: Array<{ text: string; confidence?: number; box?: [number,number,number,number] }>; }
export interface OcrProvider { readonly id: string; readonly mode: 'offline' | 'online'; recognize(input: OcrInput): Promise<OcrOutput>; }
export class OcrProviderRegistry { private providers = new Map<string,OcrProvider>(); register(provider: OcrProvider) { this.providers.set(provider.id,provider); } get(id:string) { const provider=this.providers.get(id); if(!provider) throw new Error(`OCR provider not configured: ${id}`); return provider; } list() { return [...this.providers.values()].map(({id,mode})=>({id,mode})); } }
