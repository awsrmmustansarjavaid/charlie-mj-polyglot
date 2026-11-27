import type { CommentContent, PostContent, SocialPlatform } from '../../shared-types/src';
export interface PageContext { platform: SocialPlatform; url: string; title: string; }
export interface ContentChangeEvent { kind: 'navigation' | 'content-updated'; }
export interface SocialPlatformAdapter {
  readonly platform: SocialPlatform;
  canHandle(url: URL): boolean;
  detectPage(): Promise<PageContext>;
  extractPost(): Promise<PostContent | null>;
  extractVisibleComments(): Promise<CommentContent[]>;
  observePageChanges(callback: (event: ContentChangeEvent) => void): () => void;
  dispose(): void;
}
