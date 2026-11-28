import { useWorkspace } from '../../services/content-service';
import { FacebookWorkspace } from '../../platforms/facebook/FacebookWorkspace';
import { InstagramWorkspace } from '../../platforms/instagram/InstagramWorkspace';
import { TikTokWorkspace } from '../../platforms/tiktok/TikTokWorkspace';
import { YouTubeWorkspace } from '../../platforms/youtube/YouTubeWorkspace';
import { ContentInspector } from './ContentInspector';
import { MobileAppView } from './MobileAppView';
import { PlatformSwitcher } from './PlatformSwitcher';

export function NativeWorkspace() {
  const { platform, mode } = useWorkspace();
  return (
    <div className="nw-root">
      <div className="nw-main">
        <PlatformSwitcher />
        {mode === 'app' ? <MobileAppView /> : (
          <div className="nw-body">
            {platform === 'instagram' && <InstagramWorkspace />}
            {platform === 'tiktok' && <TikTokWorkspace />}
            {platform === 'facebook' && <FacebookWorkspace />}
            {platform === 'youtube' && <YouTubeWorkspace />}
          </div>)}
      </div>
      <ContentInspector />
    </div>
  );
}
