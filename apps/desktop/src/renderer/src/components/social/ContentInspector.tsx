import { useState } from 'react';
import { Camera, Download, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { textDirection } from '@pkg/export/src/rtl';
import { EXPORT_FORMATS, copyTexts, useWorkspace, type ExportScope } from '../../services/content-service';
import { CopyButton } from '../shared/CopyButton';
import { MediaArea, SourceBadge } from './PostCard';
import type { ExportFormat } from '@pkg/export/src';

type Tab = 'Post' | 'Comments' | 'Extracted Text' | 'Translation' | 'Saved';
const TABS: Tab[] = ['Post', 'Comments', 'Extracted Text', 'Translation', 'Saved'];
const LANGS = ['Urdu', 'English', 'Arabic', 'Turkish', 'Persian', 'German', 'French', 'Spanish'];

export function ContentInspector() {
  const [tab, setTab] = useState<Tab>('Post');
  const s = useWorkspace();
  const post = s.selectedPost();
  const ex = s.settings.export; const cap = s.settings.capture;
  const [format, setFormat] = useState<ExportFormat>(ex.defaultFormat);
  const [scope, setScope] = useState<ExportScope>(ex.defaultScope);
  const [opts, setOpts] = useState({ includeAuthors: cap.includeAuthors, includeTimestamps: cap.includeTimestamps, includeHashtags: cap.includeHashtags, includeMetadata: cap.includeMetadata });
  const saved = s.library.filter((p) => p.platform === s.platform);

  return (
    <aside className="inspector nw-inspector">
      <div className="inspector-tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      <div className="inspector-body">
        {tab === 'Saved' ? (
          <div className="stack">
            <p className="hint">Stored only on this device (SQLite).</p>
            {saved.length === 0 && <p className="empty-line">Nothing saved for this platform yet.</p>}
            {saved.map((p) => (
              <div key={p.id} className="saved-row" onClick={() => s.selectPost(p.id)}><div><b>{p.creator ?? 'Unknown'}</b><span dir={textDirection(p.caption)}>{p.caption.slice(0, 80)}</span></div><button className="icon-button small" title="Remove" onClick={(e) => { e.stopPropagation(); void s.removeFromLibrary(p.id); }}><Trash2 size={13} /></button></div>
            ))}
          </div>
        ) : !post ? (
          <div className="inspector-empty"><ShieldCheck size={22} /><b>No post selected</b><span>Select a post in the workspace, or open the mobile app view, sign in, open a post and press <i>Capture</i> to bring it into Polyglot.</span></div>
        ) : tab === 'Post' ? (
          <div className="stack">
            <div className="row-between"><b>{post.creator ?? 'Unknown creator'}</b><SourceBadge post={post} /></div>
            <MediaArea post={post} />
            <p className="caption-text" dir={textDirection(post.caption)}>{post.caption || '—'}</p>
            <div className="btn-grid">
              <CopyButton label="Copy Caption" text={() => copyTexts.caption(post)} />
              <CopyButton label="Copy Hashtags" text={() => copyTexts.hashtags(post)} disabled={post.hashtags.length === 0} />
              <CopyButton label="Copy Post" text={() => copyTexts.post(post)} />
              <CopyButton label="Copy Everything" text={() => copyTexts.everything(post, cap.copyFormat === 'plain')} />
            </div>
            <div className="btn-grid">
              <button className="copy-btn" onClick={() => void s.saveSelected()}><Save size={14} /><span>Save locally</span></button>
              <button className="copy-btn" disabled={s.mode !== 'app'} title={s.mode === 'app' ? 'Capture the visible app screen' : 'Available in Mobile app view'} onClick={() => void s.attachScreenshot(post.platform)}><Camera size={14} /><span>Screenshot</span></button>
            </div>
          </div>
        ) : tab === 'Comments' ? (
          <div className="stack">
            <div className="banner">
              <b>{post.commentStats.collected} collected</b>
              {post.commentStats.reportedTotal ? <> · page reports {post.commentStats.reportedTotal.toLocaleString()}</> : null}
              <span>Only comments already loaded on screen can be collected. Comments that are hidden, not loaded, or private are never counted as collected.</span>
            </div>
            <div className="btn-grid">
              <CopyButton label="Copy All Comments" text={() => copyTexts.allComments(post)} disabled={post.comments.length === 0} />
              <CopyButton label={`Copy Selected (${s.selectedCommentIds.length})`} disabled={s.selectedCommentIds.length === 0} text={() => post.comments.filter((c) => s.selectedCommentIds.includes(c.id)).map((c) => copyTexts.comment(c)).join('\n')} />
            </div>
            {post.comments.length === 0 && <p className="empty-line">No comments collected. Open the post's comments in the app view, then capture again.</p>}
            <ul className="comment-list">{post.comments.map((c) => (
              <li key={c.id}>
                <input type="checkbox" aria-label="Select comment" checked={s.selectedCommentIds.includes(c.id)} onChange={() => s.toggleComment(c.id)} />
                <div><b>{c.author ? `@${c.author.replace(/^@/, '')}` : 'Anonymous'}</b><p dir={textDirection(c.text)}>{c.text}</p></div>
                <CopyButton compact title="Copy this comment" text={() => copyTexts.comment(c)} />
              </li>))}
            </ul>
          </div>
        ) : tab === 'Extracted Text' ? (
          <div className="stack">
            <p className="hint">Paste or edit text here (for example text read from a screenshot). The offline OCR engine ships in a later phase; nothing is sent online.</p>
            <textarea className="text-area" dir="auto" placeholder="Extracted text…" value={post.ocrText ?? ''} onChange={(e) => s.updatePost(post.id, { ocrText: e.target.value })} />
            <CopyButton label="Copy text" text={() => post.ocrText ?? ''} disabled={!post.ocrText} />
          </div>
        ) : (
          <div className="stack">
            <p className="hint">Translation providers arrive in a later phase and will always ask before sending text online. Until then you can store your own translation next to the original.</p>
            <label className="field">Target language<select value={post.targetLanguage ?? s.settings.language.defaultTargetLanguage} onChange={(e) => s.updatePost(post.id, { targetLanguage: e.target.value })}>{LANGS.map((l) => <option key={l}>{l}</option>)}</select></label>
            <p className="caption-text" dir={textDirection(post.caption)}>{post.caption}</p>
            <textarea className="text-area" dir="auto" placeholder="Translation…" value={post.translatedText ?? ''} onChange={(e) => s.updatePost(post.id, { translatedText: e.target.value })} />
            <CopyButton label="Copy translation" text={() => post.translatedText ?? ''} disabled={!post.translatedText} />
          </div>
        )}
      </div>

      <section className="export-panel" aria-label="Export">
        <div className="export-title"><Download size={15} /><b>Export captions &amp; comments</b></div>
        <div className="export-grid">
          <label className="field">Format<select value={format} onChange={(e) => setFormat(e.target.value as ExportFormat)}>{EXPORT_FORMATS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
          <label className="field">Scope<select value={scope} onChange={(e) => setScope(e.target.value as ExportScope)}>
            <option value="post">Complete post</option><option value="caption">Caption only</option><option value="comments">All comments</option>
            <option value="selected">Selected comments</option><option value="translation">Original + translation</option></select></label>
        </div>
        <div className="checks">
          {([['includeAuthors', 'Usernames'], ['includeTimestamps', 'Timestamps'], ['includeHashtags', 'Hashtags'], ['includeMetadata', 'URL & metadata']] as const).map(([k, l]) => (
            <label key={k}><input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} />{l}</label>))}
        </div>
        <button className="primary-button full" disabled={!post} onClick={() => void s.exportSelected(format, scope, opts)}><Download size={15} /> Export {format.toUpperCase()}</button>
      </section>
    </aside>
  );
}
