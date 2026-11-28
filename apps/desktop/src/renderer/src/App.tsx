import { useEffect } from 'react';
import { BookOpen, ChevronDown, Copy, Download, Globe2, Home, Languages, Library, ScanText, Search, Settings, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { NativeWorkspace } from './components/social/NativeWorkspace';
import { ComingSoon, Dashboard, ExportManager, SavedContent } from './pages/Pages';
import { useWorkspace, type Section } from './services/content-service';
import './styles.css';

const NAV: { label: Section; icon: typeof Home }[] = [
  { label: 'Dashboard', icon: Home }, { label: 'Social Workspace', icon: Globe2 }, { label: 'Content Extractor', icon: Copy }, { label: 'Screenshot & OCR', icon: ScanText },
  { label: 'Translation Studio', icon: Languages }, { label: 'Learning Library', icon: BookOpen }, { label: 'Saved Content', icon: Library }, { label: 'Export Manager', icon: Download }, { label: 'Settings', icon: Settings },
];

const PLANNED: Partial<Record<Section, string>> = {
  'Content Extractor': 'Per-item copy buttons live inside the Social Workspace and its Content Inspector today. A standalone extractor for any page arrives in a later phase.',
  'Screenshot & OCR': 'Screenshots can already be attached to captured posts. The offline OCR engine (English, Urdu, Arabic, Persian, Turkish) arrives in the next phase.',
  'Translation Studio': 'Translation providers (offline first, online only with your confirmation) arrive in a later phase. Store translations next to posts in the inspector today.',
  'Learning Library': 'The Charlie MJ Language learning engine is migrated in its own phase, with the original transcript engine kept authoritative.',
  Settings: 'Privacy, provider and data-folder settings arrive with the portable data-path resolver.',
};

export default function App() {
  const { section, setSection, notice, refreshLibrary, mode } = useWorkspace();
  useEffect(() => { void refreshLibrary(); }, [refreshLibrary]);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><BrandLogo /></div>
        <button className="profile-chip"><span className="status-dot" /> Local workspace <ChevronDown size={14} /></button>
        <div className="nav-label">WORKSPACE</div>
        <nav>{NAV.map((item) => <button key={item.label} className={`nav-item ${section === item.label ? 'active' : ''}`} onClick={() => setSection(item.label)}><item.icon size={17} /><span>{item.label}</span></button>)}</nav>
        <div className="sidebar-bottom"><div className="privacy-card"><ShieldCheck size={17} /><div><b>Local-first privacy</b><span>Stored on this device</span></div></div><div className="version">Charlie MJ Polyglot · v0.2.0</div></div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div><div className="eyebrow">YOUR MULTILINGUAL WORKSPACE</div><h1>{section}</h1></div>
          <div className="top-actions"><button className="icon-button" title="Search"><Search size={18} /></button>
            <button className="primary-button" onClick={() => setSection('Social Workspace')}><Globe2 size={16} /> {section === 'Social Workspace' && mode === 'website' ? 'Official website' : 'Social workspace'}</button></div></header>
        <div className="content">
          {section === 'Dashboard' ? <Dashboard /> : section === 'Social Workspace' ? <NativeWorkspace /> : section === 'Saved Content' ? <SavedContent /> : section === 'Export Manager' ? <ExportManager /> : <ComingSoon title={section} text={PLANNED[section] ?? 'Planned module.'} />}
        </div>
        <footer className="statusbar"><span><i /> {notice}</span><span>LOCAL-FIRST <b>·</b> WINDOWS EDITION</span></footer>
      </main>
    </div>
  );
}
