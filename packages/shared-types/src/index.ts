export type SocialPlatform = 'instagram' | 'tiktok' | 'facebook' | 'youtube' | 'web';
export type NativePlatform = Exclude<SocialPlatform, 'web'>;

export interface PostContent { id: string; platform: SocialPlatform; url: string; creator?: string; caption: string; hashtags: string[]; capturedAt: string; }
export interface CommentContent { id: string; author?: string; text: string; timestamp?: string; source: 'visible' | 'scroll-loaded' | 'selected'; }
export interface CaptureResult { title: string; url: string; text: string; capturedAt: string; }
export interface OcrResult { text: string; language?: string; confidence?: number; provider: 'offline' | 'online'; }

/**
 * Where a post shown in the native workspace came from. Real account data is never invented:
 * - `capture`: the user pressed Capture while viewing the official website.
 * - `library`: the user previously saved it locally.
 * - `sample`: clearly labelled design-preview content, never presented as real.
 */
export type PostSource = 'capture' | 'library' | 'sample';

export interface PostRecord extends Omit<PostContent, 'platform'> {
  platform: NativePlatform;
  title?: string;
  mediaKind: 'image' | 'video' | 'text';
  comments: CommentContent[];
  /** Honest comment accounting: how many were collected vs how many the page claimed to have. */
  commentStats: { collected: number; reportedTotal?: number };
  screenshotDataUrl?: string;
  ocrText?: string;
  translatedText?: string;
  targetLanguage?: string;
  source: PostSource;
  notes?: string;
}

/** Result of the in-page extractor (runs inside the official website view). */
export interface PageExtraction {
  platform: SocialPlatform;
  url: string;
  title: string;
  creator?: string;
  caption: string;
  hashtags: string[];
  comments: { author?: string; text: string; timestamp?: string }[];
  reportedCommentTotal?: number;
  mediaKind: 'image' | 'video' | 'text';
  diagnostics: { captionStrategy: string; commentStrategy: string; commentCandidates: number };
  capturedAt: string;
}
