export {};
declare global {
  interface Window { polyglot: {
    createTab(input: { id: string; url: string; platform: 'instagram'|'tiktok'|'facebook'|'youtube'|'web' }): Promise<{id:string;url:string;title:string}>;
    activateTab(id:string): Promise<boolean>; setBrowserLayout(input:{visible:boolean;viewport:'mobile'|'desktop'}): Promise<boolean>; navigate(input:{id:string;url:string}): Promise<{url:string}>;
    back(id:string): Promise<void>; forward(id:string): Promise<void>; refresh(id:string): Promise<void>; closeTab(id:string): Promise<boolean>;
    captureVisibleText(id:string): Promise<{title:string;url:string;text:string;capturedAt:string}>;
  } }
}
