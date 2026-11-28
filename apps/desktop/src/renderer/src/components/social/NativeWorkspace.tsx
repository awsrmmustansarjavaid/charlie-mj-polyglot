import { useWorkspace } from '../../services/content-service';
import { FacebookWorkspace } from '../../platforms/facebook/FacebookWorkspace';
import { InstagramWorkspace } from '../../platforms/instagram/InstagramWorkspace';
import { TikTokWorkspace } from '../../platforms/tiktok/TikTokWorkspace';
import { YouTubeWorkspace } from '../../platforms/youtube/YouTubeWorkspace';
import { ContentInspector } from './ContentInspector';
import { PlatformSwitcher } from './PlatformSwitcher';
import { WebsiteView } from './WebsiteView';

export function NativeWorkspace() {
  const { platform, mode, showSamples, setShowSamples } = useWorkspace();
  return (
    <div className="nw-root">
      <div className="nw-main">
        <PlatformSwitcher />
        {mode === 'website' ? <WebsiteView /> : (
          <>
            <div className="nw-notice">
              <span>{showSamples ? 'Showing SAMPLE content so you can preview the interface. Your real posts appear here after you capture them from the official website.' : 'Showing only your captured and saved posts.'}</span>
              <label><input type="checkbox" checked={showSamples} onChange={(e) => setShowSamples(e.target.checked)} /> Sample content</label>
            </div>
            <div className="nw-body">
              {platform === 'instagram' && <InstagramWorkspace />}
              {platform === 'tiktok' && <TikTokWorkspace />}
              {platform === 'facebook' && <FacebookWorkspace />}
              {platform === 'youtube' && <YouTubeWorkspace />}
            </div>
          </>
        )}
      </div>
      <ContentInspector />
    </div>
  );
}
