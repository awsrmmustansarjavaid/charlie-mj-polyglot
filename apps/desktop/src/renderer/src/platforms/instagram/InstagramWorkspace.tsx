import { useState } from 'react';
import { PostCard } from '../../components/social/PostCard';
import { EmptyFeed } from '../../components/social/EmptyFeed';
import { useWorkspace } from '../../services/content-service';

const TABS = ['Home', 'Reels', 'Saved'] as const;

export function InstagramWorkspace() {
  const { visiblePosts, selectedPostId, selectPost, library } = useWorkspace();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Home');
  const all = visiblePosts('instagram');
  const posts = tab === 'Reels' ? all.filter((p) => p.mediaKind === 'video') : tab === 'Saved' ? library.filter((p) => p.platform === 'instagram') : all;
  const creators = Array.from(new Set(all.map((p) => p.creator).filter((c): c is string => Boolean(c))));
  return (
    <div className="ig">
      <nav className="sub-nav">{TABS.map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</nav>
      {creators.length > 0 && <div className="stories" aria-label="Creators in this feed">{creators.map((c) => <button key={c} className="story" onClick={() => selectPost(all.find((p) => p.creator === c)?.id ?? null)}><i>{c[0]?.toUpperCase()}</i><span>{c}</span></button>)}</div>}
      <div className="ig-feed">
        {posts.length === 0 ? <EmptyFeed label="Instagram" /> : posts.map((p) => <PostCard key={p.id} post={p} selected={p.id === selectedPostId} onSelect={() => selectPost(p.id)} />)}
      </div>
    </div>
  );
}
