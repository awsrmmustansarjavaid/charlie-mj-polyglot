import { Globe2, LayoutGrid } from 'lucide-react';
import { PLATFORMS } from '../../services/platforms';
import { useWorkspace } from '../../services/content-service';

export function PlatformSwitcher() {
  const { platform, setPlatform, mode, setMode } = useWorkspace();
  return (
    <div className="nw-switcher">
      <div className="nw-platforms" role="tablist" aria-label="Platform">
        {PLATFORMS.map((p) => (
          <button key={p.id} role="tab" aria-selected={platform === p.id} className={platform === p.id ? 'on' : ''} style={{ ['--accent' as string]: p.accent }} onClick={() => setPlatform(p.id)}>
            <i /> {p.label}
          </button>))}
      </div>
      <div className="seg" role="group" aria-label="Workspace mode">
        <button className={mode === 'native' ? 'on' : ''} onClick={() => setMode('native')}><LayoutGrid size={14} /> Native workspace</button>
        <button className={mode === 'website' ? 'on' : ''} onClick={() => setMode('website')}><Globe2 size={14} /> Official website</button>
      </div>
    </div>
  );
}
