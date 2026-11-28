import { Play } from 'lucide-react';
import { textDirection } from '@pkg/export/src/rtl';
import { EmptyFeed } from '../../components/social/EmptyFeed';
import { MediaArea, SourceBadge } from '../../components/social/PostCard';
import { CopyButton } from '../../components/shared/CopyButton';
import { copyTexts, useWorkspace } from '../../services/content-service';

export function YouTubeWorkspace() {
  const { visiblePosts, selectedPostId, selectPost } = useWorkspace();
  const posts = visiblePosts('youtube');
  const post = posts.find((p) => p.id === selectedPostId) ?? posts[0];
  if (!post) return <EmptyFeed label="YouTube" />;
  return (
    <div className="yt">
      <section className="yt-main">
        <div className="yt-player"><MediaArea post={post} tall /><Play className="yt-play" size={44} /></div>
        <h3 dir={textDirection(post.title ?? post.caption)}>{post.title || post.caption.slice(0, 90)}</h3>
        <div className="row-between"><span className="muted">{post.creator} <SourceBadge post={post} /></span><CopyButton compact label="Description" text={() => copyTexts.caption(post)} /></div>
        <p className="caption-text" dir={textDirection(post.caption)}>{post.caption}</p>
        <p className="hint">Transcripts come from the existing Charlie MJ Language engine in the YouTube integration phase.</p>
      </section>
      <aside className="yt-list">{posts.map((p) => (
        <button key={p.id} className={`yt-item ${p.id === post.id ? 'on' : ''}`} onClick={() => selectPost(p.id)}><div className="thumb"><Play size={16} /></div><div><b dir={textDirection(p.caption)}>{p.caption.slice(0, 70)}</b><span>{p.creator}</span></div></button>))}
      </aside>
    </div>
  );
}
