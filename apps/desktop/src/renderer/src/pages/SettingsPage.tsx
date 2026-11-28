import { useEffect, useState, type ReactNode } from 'react';
import { DEVICE_PRESETS, type AppSettings, type SettingsPatch } from '@pkg/settings/src';
import { PLATFORMS } from '../services/platforms';
import { useWorkspace } from '../services/content-service';

type Group = 'General' | 'Mobile app & accounts' | 'Capture & copy' | 'Export' | 'Language & AI' | 'Privacy & data' | 'About';
const GROUPS: Group[] = ['General', 'Mobile app & accounts', 'Capture & copy', 'Export', 'Language & AI', 'Privacy & data', 'About'];

function Row({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  return <div className="set-row"><div><b>{title}</b>{help && <span>{help}</span>}</div><div className="set-control">{children}</div></div>;
}
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return <label className="switch"><input type="checkbox" role="switch" aria-label={label} checked={value} onChange={(e) => onChange(e.target.checked)} /><i /></label>;
}
function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <select aria-label={label} className="set-select" value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
}

export function SettingsPage() {
  const { settings: s, updateSettings, resetSettings, setNotice, refreshLibrary } = useWorkspace();
  const [group, setGroup] = useState<Group>('General');
  const [info, setInfo] = useState<{ version: string; electron: string; chrome: string; platform: string; dataFolder: string; portable: boolean } | null>(null);
  const [sessions, setSessions] = useState<Record<string, boolean | null>>({});
  const set = (patch: SettingsPatch): void => { void updateSettings(patch); };
  const confirm = (text: string): boolean => !s.general.confirmBeforeClearing || window.confirm(text);

  useEffect(() => { window.polyglot.app.info().then(setInfo).catch(() => setInfo(null)); }, []);
  useEffect(() => {
    if (group !== 'Mobile app & accounts') return;
    void Promise.all(PLATFORMS.map(async (p) => [p.id, await window.polyglot.browser.sessionStatus(p.id).then((r) => r.signedIn).catch(() => null)] as const)).then((e) => setSessions(Object.fromEntries(e)));
  }, [group]);

  const langs: [AppSettings['language']['defaultTargetLanguage'], string][] = ['Urdu', 'English', 'Arabic', 'Turkish', 'Persian', 'German', 'French', 'Spanish'].map((l) => [l as never, l]);
  const toggleOcr = (code: AppSettings['language']['ocrLanguages'][number]): void => {
    const cur = s.language.ocrLanguages; set({ language: { ocrLanguages: cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code] } });
  };

  return (
    <div className="settings">
      <nav className="settings-nav" aria-label="Settings sections">{GROUPS.map((g) => <button key={g} className={group === g ? 'on' : ''} onClick={() => setGroup(g)}>{g}</button>)}</nav>
      <div className="settings-body">
        <h2>{group}</h2>

        {group === 'General' && <>
          <Row title="Open on start" help="The page shown when Polyglot launches."><Select label="Start page" value={s.general.startSection} options={[['Dashboard', 'Dashboard'], ['Social Workspace', 'Social Workspace'], ['Saved Content', 'Saved Content']]} onChange={(v) => set({ general: { startSection: v } })} /></Row>
          <Row title="Default platform"><Select label="Default platform" value={s.general.defaultPlatform} options={PLATFORMS.map((p) => [p.id, p.label])} onChange={(v) => set({ general: { defaultPlatform: v } })} /></Row>
          <Row title="Default view" help="Mobile app = your real signed-in account in a phone frame. Captured posts = content you saved."><Select label="Default view" value={s.general.defaultView} options={[['app', 'Mobile app'], ['captured', 'Captured posts']]} onChange={(v) => set({ general: { defaultView: v } })} /></Row>
          <Row title="Confirm before clearing data" help="Ask before signing out, deleting the library or clearing website data."><Toggle label="Confirm before clearing" value={s.general.confirmBeforeClearing} onChange={(v) => set({ general: { confirmBeforeClearing: v } })} /></Row>
          <Row title="Restore all settings" help="Resets every setting on this page to its default."><button className="copy-btn" onClick={() => { if (confirm('Restore all settings to defaults?')) void resetSettings(); }}>Restore defaults</button></Row>
        </>}

        {group === 'Mobile app & accounts' && <>
          <Row title="Device profile" help="Controls the user agent, screen size and touch emulation used for the app view."><Select label="Device profile" value={s.browser.devicePreset} options={Object.entries(DEVICE_PRESETS).map(([id, d]) => [id as keyof typeof DEVICE_PRESETS, d.label])} onChange={(v) => set({ browser: { devicePreset: v } })} /></Row>
          <Row title={`Zoom (${s.browser.zoomPercent}%)`}><input aria-label="Zoom" type="range" min={50} max={200} step={10} value={s.browser.zoomPercent} onChange={(e) => set({ browser: { zoomPercent: Number(e.target.value) } })} /></Row>
          <Row title="Show bottom tab bar" help="App-style shortcuts (Home, Explore, Reels…) under the phone screen."><Toggle label="Show bottom tab bar" value={s.browser.showBottomTabBar} onChange={(v) => set({ browser: { showBottomTabBar: v } })} /></Row>
          <Row title="Keep me signed in after restart" help="Off = sessions live in memory only. Applies the next time a platform view is opened."><Toggle label="Keep sessions" value={s.browser.keepSessionsBetweenRestarts} onChange={(v) => set({ browser: { keepSessionsBetweenRestarts: v } })} /></Row>
          <Row title="Open other links in system browser"><Toggle label="External links" value={s.browser.openExternalLinksInSystemBrowser} onChange={(v) => set({ browser: { openExternalLinksInSystemBrowser: v } })} /></Row>
          <h3>Website permissions</h3>
          <Row title="Camera and microphone" help="Off by default. Needed for posting or live video."><Toggle label="Camera and microphone" value={s.browser.allowMicrophoneCamera} onChange={(v) => set({ browser: { allowMicrophoneCamera: v } })} /></Row>
          <Row title="Notifications"><Toggle label="Notifications" value={s.browser.allowNotifications} onChange={(v) => set({ browser: { allowNotifications: v } })} /></Row>
          <Row title="Location"><Toggle label="Location" value={s.browser.allowLocation} onChange={(v) => set({ browser: { allowLocation: v } })} /></Row>
          <h3>Accounts</h3>
          <p className="hint">You sign in on each official page. Polyglot never sees or stores passwords; it only checks whether a session cookie exists.</p>
          {PLATFORMS.map((p) => (
            <Row key={p.id} title={p.label} help={sessions[p.id] === undefined ? 'Checking…' : sessions[p.id] ? 'Signed in on this device' : 'Not signed in'}>
              <button className="copy-btn" onClick={() => { if (confirm(`Sign out of ${p.label} on this device?`)) void window.polyglot.browser.clearSession(p.id).then(() => { setSessions((x) => ({ ...x, [p.id]: false })); setNotice(`Signed out of ${p.label}.`); }); }}>Sign out</button>
            </Row>))}
        </>}

        {group === 'Capture & copy' && <>
          <Row title="Open a post after capture" help="Selects the captured post in the inspector."><Toggle label="Open captured post" value={s.capture.autoOpenCapturedPost} onChange={(v) => set({ capture: { autoOpenCapturedPost: v } })} /></Row>
          <Row title="Include usernames"><Toggle label="Include usernames" value={s.capture.includeAuthors} onChange={(v) => set({ capture: { includeAuthors: v } })} /></Row>
          <Row title="Include timestamps" help="Only where the page shows them."><Toggle label="Include timestamps" value={s.capture.includeTimestamps} onChange={(v) => set({ capture: { includeTimestamps: v } })} /></Row>
          <Row title="Include hashtags"><Toggle label="Include hashtags" value={s.capture.includeHashtags} onChange={(v) => set({ capture: { includeHashtags: v } })} /></Row>
          <Row title="Include URL & metadata"><Toggle label="Include metadata" value={s.capture.includeMetadata} onChange={(v) => set({ capture: { includeMetadata: v } })} /></Row>
          <Row title="“Copy Everything” format" help="Structured adds platform, creator and URL headings."><Select label="Copy format" value={s.capture.copyFormat} options={[['structured', 'Structured'], ['plain', 'Plain text']]} onChange={(v) => set({ capture: { copyFormat: v } })} /></Row>
        </>}

        {group === 'Export' && <>
          <Row title="Default format"><Select label="Default format" value={s.export.defaultFormat} options={[['docx', 'Word (.docx)'], ['pdf', 'PDF'], ['md', 'Markdown'], ['txt', 'Text'], ['csv', 'CSV'], ['json', 'JSON'], ['html', 'HTML']]} onChange={(v) => set({ export: { defaultFormat: v } })} /></Row>
          <Row title="Default scope"><Select label="Default scope" value={s.export.defaultScope} options={[['post', 'Complete post'], ['caption', 'Caption only'], ['comments', 'All comments'], ['selected', 'Selected comments'], ['translation', 'Original + translation']]} onChange={(v) => set({ export: { defaultScope: v } })} /></Row>
          <Row title="Default folder" help={s.export.defaultFolder || 'Your Documents folder'}>
            <button className="copy-btn" onClick={() => void window.polyglot.app.chooseFolder().then((f) => { if (f) set({ export: { defaultFolder: f } }); })}>Choose…</button>
            {s.export.defaultFolder && <button className="copy-btn" onClick={() => set({ export: { defaultFolder: '' } })}>Reset</button>}</Row>
          <Row title="UTF-8 BOM for TXT and CSV" help="Helps Windows Notepad and Excel show Urdu/Arabic correctly."><Toggle label="UTF-8 BOM" value={s.export.utf8Bom} onChange={(v) => set({ export: { utf8Bom: v } })} /></Row>
          <Row title="PDF page size"><Select label="PDF page size" value={s.export.pdfPageSize} options={[['A4', 'A4'], ['Letter', 'US Letter']]} onChange={(v) => set({ export: { pdfPageSize: v } })} /></Row>
        </>}

        {group === 'Language & AI' && <>
          <p className="hint">These choices are saved now and used when the OCR and translation engines arrive. Nothing is sent online today.</p>
          <Row title="OCR provider" help="Offline keeps screenshots on this device."><Select label="OCR provider" value={s.language.ocrProvider} options={[['offline', 'Offline (recommended)'], ['online', 'Online (asks first)']]} onChange={(v) => set({ language: { ocrProvider: v } })} /></Row>
          <Row title="Translation provider"><Select label="Translation provider" value={s.language.translationProvider} options={[['offline', 'Offline (recommended)'], ['online', 'Online (asks first)']]} onChange={(v) => set({ language: { translationProvider: v } })} /></Row>
          <Row title="Default target language"><Select label="Target language" value={s.language.defaultTargetLanguage} options={langs} onChange={(v) => set({ language: { defaultTargetLanguage: v } })} /></Row>
          <Row title="OCR languages" help="Models are downloaded only for languages you tick.">
            <div className="chips">{([['eng', 'English'], ['urd', 'Urdu'], ['ara', 'Arabic'], ['fas', 'Persian'], ['tur', 'Turkish']] as const).map(([c, l]) => (
              <label key={c} className={s.language.ocrLanguages.includes(c) ? 'on' : ''}><input type="checkbox" checked={s.language.ocrLanguages.includes(c)} onChange={() => toggleOcr(c)} />{l}</label>))}</div></Row>
          <Row title="Confirm before any online processing" help="Shows what will be sent and to which provider."><Toggle label="Confirm online processing" value={s.language.confirmBeforeOnlineProcessing} onChange={(v) => set({ language: { confirmBeforeOnlineProcessing: v } })} /></Row>
        </>}

        {group === 'Privacy & data' && <>
          <Row title="Local-only mode" help="Blocks every online provider, even if selected."><Toggle label="Local-only mode" value={s.privacy.localOnlyMode} onChange={(v) => set({ privacy: { localOnlyMode: v } })} /></Row>
          <Row title="Keep browser history"><Toggle label="Browser history" value={s.privacy.keepBrowserHistory} onChange={(v) => set({ privacy: { keepBrowserHistory: v } })} /></Row>
          <Row title="Clipboard history" help="Off by default. Polyglot never reads your clipboard; it only writes when you press Copy."><Toggle label="Clipboard history" value={s.privacy.keepClipboardHistory} onChange={(v) => set({ privacy: { keepClipboardHistory: v } })} /></Row>
          <Row title="Redact logs" help="Keep passwords, cookies and captured text out of logs."><Toggle label="Redact logs" value={s.privacy.redactLogs} onChange={(v) => set({ privacy: { redactLogs: v } })} /></Row>
          <h3>Your data</h3>
          <Row title="Data folder" help={info?.dataFolder ?? '…'}><button className="copy-btn" onClick={() => void window.polyglot.app.openDataFolder()}>Open folder</button></Row>
          <Row title="Back up library" help="Saves a copy of the local SQLite database."><button className="copy-btn" onClick={() => void window.polyglot.app.backup().then((r) => setNotice(r.saved ? `Backup saved → ${r.path}` : 'Backup cancelled.'))}>Back up…</button></Row>
          <Row title="Delete saved library" help="Removes saved posts, comments and export history from this device."><button className="copy-btn danger" onClick={() => { if (confirm('Delete everything in your saved library? This cannot be undone.')) void window.polyglot.app.clearLibrary().then(() => refreshLibrary()).then(() => setNotice('Saved library deleted.')); }}>Delete library</button></Row>
          <Row title="Sign out of all platforms" help="Clears cookies and website data for Instagram, TikTok, Facebook and YouTube."><button className="copy-btn danger" onClick={() => { if (confirm('Sign out of every platform on this device?')) void window.polyglot.app.clearBrowsing().then(() => setNotice('Signed out of all platforms.')); }}>Clear all sessions</button></Row>
        </>}

        {group === 'About' && <>
          <Row title="Charlie MJ Polyglot" help="Every Post. Every Language. One Workspace.">{info ? `v${info.version}` : '…'}</Row>
          <Row title="Runtime">{info ? `Electron ${info.electron} · Chromium ${info.chrome} · ${info.platform}` : '…'}</Row>
          <Row title="Edition" help={info?.portable ? 'Portable: data stays beside the app.' : 'Installed: data lives in your user profile.'}>{info?.portable ? 'Portable' : 'Installed'}</Row>
          <Row title="Licence" help="Charlie MJ Language components are reused under the MIT licence with attribution.">MIT</Row>
        </>}
      </div>
    </div>
  );
}
