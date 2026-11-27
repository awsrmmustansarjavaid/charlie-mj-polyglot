import type { SocialPlatformAdapter, PageContext, ContentChangeEvent } from '../../../platform-contracts/src';
import type { PostContent, CommentContent } from '../../../shared-types/src';

/** Minimal, permission-respecting adapter contract. Site selectors require live compatibility testing. */
export class YoutubeAdapter implements SocialPlatformAdapter {
  readonly platform = 'youtube' as const;
  canHandle(url: URL): boolean { return ['youtube.com', 'youtu.be'].some((host) => url.hostname === host || url.hostname.endsWith('.' + host)); }
  async detectPage(): Promise<PageContext> { return { platform: this.platform, url: 'https://'+'youtube.com', title: 'Youtube' }; }
  async extractPost(): Promise<PostContent | null> { return null; /* Implement only against user-visible, loaded page content. */ }
  async extractVisibleComments(): Promise<CommentContent[]> { return []; /* Never claim inaccessible comments were collected. */ }
  observePageChanges(_callback: (event: ContentChangeEvent) => void): () => void { return () => undefined; }
  dispose(): void { /* Release observers and listeners when implemented. */ }
}
