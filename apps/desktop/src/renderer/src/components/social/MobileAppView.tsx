import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, LogIn, LogOut, RotateCw, ShieldCheck } from 'lucide-react';
import { DEVICE_PRESETS, PLATFORM_APP } from '@pkg/settings/src';
import { platformInfo } from '../../services/platforms';
import { useWorkspace } from '../../services/content-service';

/**
 * The real official mobile site inside a phone frame, with the user's own login.
 * The renderer measures the screen area and tells the main process the exact bounds of the isolated view.
 * The bottom tab bar is Polyglot's own chrome that drives the real site (it never fakes content).
 */
export function MobileAppView() {
  const { platform, settings, updateSettings, capture, setNotice } = useWorkspace();
  const info = platformInfo(platform);
  const app = PLATFORM_APP[platform];
  const device = DEVICE_PRESETS[settings.browser.devicePreset];
  const screenRef = useRef<HTMLDivElement>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const syncBounds = useCallback(() => {
    const el = screenRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    void window.polyglot.browser.setBounds({ visible: true, platform, x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) });
  }, [platform]);

  const refreshStatus = useCallback(async () => {
    try { setSignedIn((await window.polyglot.browser.sessionStatus(platform)).signedIn); } catch { setSignedIn(null); }
  }, [platform]);

  useEffect(() => {
    let alive = true; setLoading(true); setSignedIn(null);
    window.polyglot.browser.open(platform, info.url)
      .then(() => { if (!alive) return; setLoading(false); syncBounds(); void refreshStatus(); })
      .catch((e) => { setNotice(`The app view could not be opened: ${String(e)}`); setLoading(false); });
    const timer = window.setInterval(() => void refreshStatus(), 3000);
    return () => { alive = false; window.clearInterval(timer); };
  }, [platform, info.url, setNotice, syncBounds, refreshStatus]);

  useLayoutEffect(() => {
    syncBounds();
    const ro = new ResizeObserver(syncBounds);
    if (screenRef.current) ro.observe(screenRef.current);
    window.addEventListener('resize', syncBounds);
    return () => { ro.disconnect(); window.removeEventListener('resize', syncBounds); };
  }, [syncBounds, settings.browser.devicePreset, settings.browser.showBottomTabBar]);

  // Hide the native overlay whenever this view leaves the screen.
  useEffect(() => () => { void window.polyglot.browser.setBounds({ visible: false, platform: null, x: 0, y: 0, width: 0, height: 0 }); }, []);

  const go = (url: string): void => { void window.polyglot.browser.navigate(platform, url).catch((e) => setNotice(String(e))); };
  async function signOut(): Promise<void> {
    if (settings.general.confirmBeforeClearing && !window.confirm(`Sign out of ${info.label} on this device? This clears its cookies and local website data.`)) return;
    await window.polyglot.browser.clearSession(platform); setNotice(`Signed out of ${info.label} on this device.`); void refreshStatus();
  }

  const mobile = device.mobile;
  return (
    <div className="app-view">
      <div className="account-bar">
        <span className={`session-chip ${signedIn ? 'in' : ''}`}><ShieldCheck size={13} /> {signedIn === null ? 'Checking session…' : signedIn ? `Signed in to ${info.label}` : `Not signed in to ${info.label}`}</span>
        {!signedIn && <button className="primary-button" onClick={() => go(app.loginUrl)}><LogIn size={15} /> Log in</button>}
        {signedIn && <button className="copy-btn" onClick={() => void signOut()}><LogOut size={14} /><span>Sign out</span></button>}
        <div className="spacer" />
        <button className="icon-button" title="Back" onClick={() => void window.polyglot.browser.back(platform)}><ChevronLeft size={16} /></button>
        <button className="icon-button" title="Reload" onClick={() => void window.polyglot.browser.refresh(platform)}><RotateCw size={15} /></button>
        <label className="inline-select"><select aria-label="Device" value={settings.browser.devicePreset} onChange={(e) => void updateSettings({ browser: { devicePreset: e.target.value as keyof typeof DEVICE_PRESETS } })}>
          {Object.entries(DEVICE_PRESETS).map(([id, d]) => <option key={id} value={id}>{d.label}</option>)}</select></label>
        <button className="primary-button" onClick={() => void capture(platform)}><Camera size={15} /> Capture this post</button>
      </div>
      {signedIn === false && <p className="hint wide">Log in on the official {info.label} page yourself — Polyglot never sees your password and only checks whether a session cookie exists. Two-factor prompts and CAPTCHAs are completed by you.</p>}
      <div className="phone-area">
        <div className={`phone ${mobile ? 'mobile' : 'desktop'}`} style={mobile ? { aspectRatio: `${device.width} / ${device.height + (settings.browser.showBottomTabBar ? 56 : 0)}` } : undefined}>
          <div className="phone-screen" ref={screenRef}>{loading && <span className="stage-loading">Opening {info.label}…</span>}</div>
          {settings.browser.showBottomTabBar && (
            <nav className="tabbar" aria-label={`${info.label} navigation`}>
              {app.tabs.map(([label, url]) => <button key={label} onClick={() => go(url)}>{label}</button>)}
            </nav>)}
        </div>
      </div>
    </div>
  );
}
