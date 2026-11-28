import { LayoutGrid, Smartphone } from 'lucide-react';
import { PLATFORMS } from '../../services/platforms';
import { useWorkspace } from '../../services/content-service';

export function PlatformSwitcher() {
  const { platform, setPlatform, mode, setMode } = useWorkspace();
  return (
    <div className="nw-switcher">
      <div className="nw-platforms" role="tablist" aria-label="Platform">
        {PLATFORMS.map((p) => (
          <button key={p.id} role="tab" aria-selected={platform === p.id} className={platform === p.id ? 'on' : ''} style={{ ['--accent' as string]: p.accent }} onClick={() => setPlatform(p.id)}><i /> {p.label}</button>))}
      </div>
      <div className="seg" role="group" aria-label="View">
        <button className={mode === 'app' ? 'on' : ''} onClick={() => setMode('app')}><Smartphone size={14} /> Mobile app</button>
        <button className={mode === 'captured' ? 'on' : ''} onClick={() => setMode('captured')}><LayoutGrid size={14} /> Captured posts</button>
      </div>
    </div>
  );
}
