import { BookOpen, Camera, Copy, Download, Globe2, Languages, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { textDirection } from '@pkg/export/src/rtl';
import { PLATFORMS } from '../services/platforms';
import { useWorkspace, type Section } from '../services/content-service';

export function Dashboard() {
  const { setSection, setPlatform, setMode, library, captured } = useWorkspace();
  const open = (id: (typeof PLATFORMS)[number]['id']): void => { setPlatform(id); setMode(useWorkspace.getState().settings.general.defaultView); setSection('Social Workspace'); };
  const tools: [Section, string, string, typeof Copy][] = [
    ['Content Extractor', 'Smart Copy', 'Captions and accessible comments', Copy], ['Screenshot & OCR', 'Screenshot & OCR', 'Extract text from images', Camera],
    ['Translation Studio', 'Translation Studio', 'Understand content across languages', Languages], ['Learning Library', 'Learning Library', 'Vocabulary and sentences', BookOpen],
  ];
  return (
    <div className="dashboard">
      <section className="hero">
        <div className="hero-copy"><div className="hero-kicker"><Sparkles size={14} /> EVERY POST. EVERY LANGUAGE.</div><h2>One workspace.<br /><em>Unlimited understanding.</em></h2>
          <p>A native social workspace for capturing, copying, translating and exporting content you can see — with local-first control.</p>
          <button className="hero-button" onClick={() => setSection('Social Workspace')}>Open social workspace <span>→</span></button></div>
        <div className="hero-orbit"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core">MJ</div><span className="orbit-tag tag-one">A↔文</span><span className="orbit-tag tag-two">عربي</span><span className="orbit-tag tag-three">EN</span></div>
      </section>
      <div className="section-heading"><div><h3>Social workspace</h3><p>Your real accounts in a mobile-app view — sign in once, then capture, copy and export.</p></div><span className="muted-small">{captured.length} CAPTURED · {library.length} SAVED</span></div>
      <div className="platform-grid">{PLATFORMS.map((p) => (
        <button className="platform-card" key={p.id} onClick={() => open(p.id)}><div className="platform-icon" style={{ background: p.accent }}><Globe2 size={20} /></div><div><b>{p.label}</b><span>{p.tagline}</span></div><span className="card-arrow">↗</span></button>))}</div>
      <div className="section-heading"><div><h3>Your tools</h3><p>Capture, understand and organise content.</p></div></div>
      <div className="tool-grid">{tools.map(([section, title, sub, Icon]) => <button key={title} className="tool-card" onClick={() => setSection(section)}><Icon /><b>{title}</b><span>{sub}</span></button>)}</div>
    </div>
  );
}

export function SavedContent() {
  const { library, selectPost, setPlatform, setMode, setSection, removeFromLibrary } = useWorkspace();
  return (
    <div className="page-pad">
      <p className="hint">Everything here is stored in a SQLite database on this device.</p>
      {library.length === 0 && <div className="nw-empty"><b>Your library is empty</b><span>Open a post in the social workspace and press “Save locally”.</span></div>}
      <div className="saved-grid">{library.map((p) => (
        <div key={p.id} className="saved-card" onClick={() => { setPlatform(p.platform); setMode('captured'); selectPost(p.id); setSection('Social Workspace'); }}>
          <div className="row-between"><b>{p.creator ?? 'Unknown'}</b><span className="muted">{p.platform}</span></div>
          <p dir={textDirection(p.caption)}>{p.caption.slice(0, 160)}</p>
          <div className="row-between"><span className="muted">{p.comments.length} comments</span><button className="icon-button small" onClick={(e) => { e.stopPropagation(); void removeFromLibrary(p.id); }} aria-label="Remove"><Trash2 size={13} /></button></div>
        </div>))}</div>
    </div>
  );
}

export function ExportManager() {
  const setSection = useWorkspace((s) => s.setSection);
  return (
    <div className="page-pad">
      <div className="nw-empty"><Download size={26} /><b>Export captions and comments</b>
        <span>Choose a post in the Social Workspace, then use the Export panel in the Content Inspector: Word (.docx), PDF, Markdown, Text, CSV, JSON or HTML — with usernames, timestamps and hashtags optional, and right-to-left text (Urdu, Arabic, Persian) preserved.</span>
        <button className="primary-button" onClick={() => setSection('Social Workspace')}>Go to Social Workspace</button></div>
    </div>
  );
}

export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <div className="coming-soon"><div className="coming-icon"><Sparkles size={25} /></div><h2>{title}</h2><p>{text}</p>
      <div className="coming-tags"><span><ShieldCheck size={12} /> Local-first</span><span>Modular</span><span>Privacy-conscious</span></div></div>
  );
}
