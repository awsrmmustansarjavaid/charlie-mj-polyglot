import { Bookmark, Languages, MessageCircle, Play } from 'lucide-react';
import type { PostRecord } from '@pkg/shared-types/src';
import { textDirection } from '@pkg/export/src/rtl';
import { copyTexts, useWorkspace } from '../../services/content-service';
import { platformInfo } from '../../services/platforms';
import { CopyButton } from '../shared/CopyButton';

export function SourceBadge({ post }: { post: PostRecord }) {
  const label = post.source === 'sample' ? 'SAMPLE' : post.source === 'capture' ? 'CAPTURED' : 'SAVED';
  return <span className={`source-badge ${post.source}`} title={post.source === 'sample' ? 'Design-preview content, not from any account' : undefined}>{label}</span>;
}

/** Media area: shows the user's own screenshot when attached; otherwise an honest placeholder (no platform media is downloaded). */
export function MediaArea({ post, tall }: { post: PostRecord; tall?: boolean }) {
  const accent = platformInfo(post.platform).accent;
  return (
    <div className={`nw-media ${tall ? 'tall' : ''}`} style={{ ['--accent' as string]: accent }}>
      {post.screenshotDataUrl ? <img src={post.screenshotDataUrl} alt="Captured screenshot" /> : (
        <div className="nw-media-empty">{post.mediaKind === 'video' ? <Play size={34} /> : null}<span>{post.mediaKind === 'text' ? 'Text post' : 'Media is not downloaded — capture a screenshot to attach one'}</span></div>
      )}
    </div>
  );
}

interface Props { post: PostRecord; selected: boolean; onSelect: () => void; showMedia?: boolean }

export function PostCard({ post, selected, onSelect, showMedia = true }: Props) {
  const saveSelected = useWorkspace((s) => s.saveSelected);
  const selectPost = useWorkspace((s) => s.selectPost);
  return (
    <article className={`nw-card ${selected ? 'selected' : ''}`} onClick={onSelect}>
      <header>
        <div className="avatar" style={{ background: platformInfo(post.platform).accent }}>{(post.creator ?? '?').replace(/^@/, '')[0]?.toUpperCase()}</div>
        <div className="who"><b>{post.creator ?? 'Unknown creator'}</b><span>{platformInfo(post.platform).label}</span></div>
        <SourceBadge post={post} />
      </header>
      {showMedia && <MediaArea post={post} />}
      <p className="caption" dir={textDirection(post.caption)}>{post.caption || '—'}</p>
      {post.hashtags.length > 0 && <div className="tags">{post.hashtags.map((t) => <span key={t}>{t}</span>)}</div>}
      <footer onClick={(e) => e.stopPropagation()}>
        <CopyButton compact label="Caption" text={() => copyTexts.caption(post)} />
        <button type="button" className="copy-btn compact" onClick={() => selectPost(post.id)} title="Open comments in the inspector"><MessageCircle size={13} /><span>{post.commentStats.collected} comments</span></button>
        <button type="button" className="copy-btn compact" onClick={() => { selectPost(post.id); }} title="Translate in the inspector"><Languages size={13} /><span>Translate</span></button>
        <button type="button" className="copy-btn compact" onClick={() => { selectPost(post.id); void saveSelected(); }} title="Save locally"><Bookmark size={13} /></button>
      </footer>
    </article>
  );
}
