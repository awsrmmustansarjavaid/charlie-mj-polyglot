import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { textDirection } from '@pkg/export/src/rtl';
import { EmptyFeed } from '../../components/social/EmptyFeed';
import { MediaArea, SourceBadge } from '../../components/social/PostCard';
import { CopyButton } from '../../components/shared/CopyButton';
import { copyTexts, useWorkspace } from '../../services/content-service';

export function TikTokWorkspace() {
  const { visiblePosts, selectedPostId, selectPost } = useWorkspace();
  const posts = visiblePosts('tiktok');
  const [drawer, setDrawer] = useState(true);
  const index = Math.max(0, posts.findIndex((p) => p.id === selectedPostId));
  const post = posts[index];
  useEffect(() => { if (!selectedPostId && posts[0]) selectPost(posts[0].id); }, [selectedPostId, posts, selectPost]);
  if (!post) return <EmptyFeed label="TikTok" />;
  const move = (d: number): void => { const next = posts[index + d]; if (next) selectPost(next.id); };
  return (
    <div className="tt">
      <div className="tt-tabs"><b>For You</b><span title="Needs an authorised account connection">Following</span><span title="Needs an authorised account connection">Discover</span></div>
      <div className="tt-stage">
        <div className="tt-player">
          <MediaArea post={post} tall />
          <div className="tt-overlay"><div className="row-between"><b>@{post.creator?.replace(/^@/, '')}</b><SourceBadge post={post} /></div><p dir={textDirection(post.caption)}>{post.caption}</p></div>
          <div className="tt-rail" onClick={(e) => e.stopPropagation()}>
            <CopyButton compact title="Copy caption" text={() => copyTexts.caption(post)} />
            <button className="copy-btn compact" title="Comments" onClick={() => setDrawer((d) => !d)}><MessageCircle size={13} /></button>
          </div>
        </div>
        <div className="tt-nav"><button className="icon-button" disabled={index === 0} onClick={() => move(-1)} aria-label="Previous video"><ChevronUp size={16} /></button><span>{index + 1}/{posts.length}</span><button className="icon-button" disabled={index >= posts.length - 1} onClick={() => move(1)} aria-label="Next video"><ChevronDown size={16} /></button></div>
        {drawer && (
          <div className="tt-drawer"><div className="row-between"><b>Comments ({post.commentStats.collected})</b><CopyButton compact label="All" text={() => copyTexts.allComments(post)} disabled={post.comments.length === 0} /></div>
            <ul>{post.comments.map((c) => <li key={c.id}><b>@{c.author}</b><p dir={textDirection(c.text)}>{c.text}</p><CopyButton compact text={() => copyTexts.comment(c)} /></li>)}</ul>
            {post.comments.length === 0 && <p className="empty-line">No comments collected.</p>}
          </div>)}
      </div>
    </div>
  );
}
