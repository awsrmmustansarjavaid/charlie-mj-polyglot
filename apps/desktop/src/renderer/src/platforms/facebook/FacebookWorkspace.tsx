import { PostCard } from '../../components/social/PostCard';
import { EmptyFeed } from '../../components/social/EmptyFeed';
import { useWorkspace } from '../../services/content-service';

export function FacebookWorkspace() {
  const { visiblePosts, selectedPostId, selectPost, library } = useWorkspace();
  const posts = visiblePosts('facebook');
  const saved = library.filter((p) => p.platform === 'facebook').length;
  return (
    <div className="fb">
      <aside className="fb-side"><b>Shortcuts</b><span className="on">News Feed</span><span>Saved ({saved})</span><span title="Needs an authorised account connection">Groups</span><span title="Needs an authorised account connection">Pages</span></aside>
      <div className="fb-feed">{posts.length === 0 ? <EmptyFeed label="Facebook" /> : posts.map((p) => <PostCard key={p.id} post={p} selected={p.id === selectedPostId} onSelect={() => selectPost(p.id)} showMedia={p.mediaKind !== 'text'} />)}</div>
    </div>
  );
}
