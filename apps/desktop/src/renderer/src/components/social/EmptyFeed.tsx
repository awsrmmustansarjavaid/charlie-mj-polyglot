import { useWorkspace } from '../../services/content-service';

export function EmptyFeed({ label }: { label: string }) {
  const setMode = useWorkspace((s) => s.setMode);
  return (
    <div className="nw-empty">
      <b>No captured {label} posts yet</b>
      <span>This view lists posts you capture or save from your own signed-in {label} session. Open the mobile app view, log in, open a post and press Capture.</span>
      <button className="primary-button" onClick={() => setMode('app')}>Open {label} app view</button>
    </div>
  );
}
