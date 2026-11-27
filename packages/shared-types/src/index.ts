export type SocialPlatform = 'instagram' | 'tiktok' | 'facebook' | 'youtube' | 'web';
export interface PostContent { id: string; platform: SocialPlatform; url: string; creator?: string; caption: string; hashtags: string[]; capturedAt: string; }
export interface CommentContent { id: string; author?: string; text: string; timestamp?: string; source: 'visible' | 'scroll-loaded' | 'selected'; }
export interface CaptureResult { title: string; url: string; text: string; capturedAt: string; }
export interface OcrResult { text: string; language?: string; confidence?: number; provider: 'offline' | 'online'; }
