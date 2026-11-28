import { useWorkspace } from '../../services/content-service';

export function EmptyFeed({ label }: { label: string }) {
  const setMode = useWorkspace((s) => s.setMode);
  return (
    <div className="nw-empty">
      <b>No {label} posts yet</b>
      <span>Native views show content you capture or save — never invented account data. Open the official website, sign in, view a post and press Capture.</span>
      <button className="primary-button" onClick={() => setMode('website')}>Open official website</button>
    </div>
  );
}
