import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { platformInfo } from '../../services/platforms';
import { useWorkspace } from '../../services/content-service';

/**
 * Optional official-website mode. The renderer measures its own stage element and tells the main process the
 * exact bounds for the isolated website view, so the view always sits inside the stage and never over the toolbar.
 */
export function WebsiteView() {
  const { platform, viewport, setViewport, capture, setNotice } = useWorkspace();
  const info = platformInfo(platform);
  const stageRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [address, setAddress] = useState(info.url);
  const [loading, setLoading] = useState(true);

  const syncBounds = useCallback(() => {
    const el = innerRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    void window.polyglot.browser.setBounds({ visible: true, platform, x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) });
  }, [platform]);

  // Open (or re-use) the isolated session for this platform.
  useEffect(() => {
    let alive = true; setLoading(true);
    window.polyglot.browser.open(platform, info.url)
      .then(async () => { if (!alive) return; setAddress((await window.polyglot.browser.currentUrl(platform)) || info.url); setLoading(false); syncBounds(); })
      .catch((e) => { setNotice(`Website could not be opened: ${String(e)}`); setLoading(false); });
    return () => { alive = false; };
  }, [platform, info.url, setNotice, syncBounds]);

  useLayoutEffect(() => {
    syncBounds();
    const ro = new ResizeObserver(syncBounds);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', syncBounds);
    return () => { ro.disconnect(); window.removeEventListener('resize', syncBounds); };
  }, [syncBounds, viewport]);

  // Hide the native overlay whenever this component leaves the screen (native mode, other page, modal…).
  useEffect(() => () => { void window.polyglot.browser.setBounds({ visible: false, platform: null, x: 0, y: 0, width: 0, height: 0 }); }, []);

  async function go(): Promise<void> {
    let url = address.trim(); if (!/^https:\/\//i.test(url)) url = `https://${url}`;
    try { const r = await window.polyglot.browser.navigate(platform, url); setAddress(r.url); } catch (e) { setNotice(String(e)); }
  }

  return (
    <div className="website-view">
      <div className="address-row">
        <button className="icon-button" title="Back" onClick={() => void window.polyglot.browser.back(platform)}><ChevronLeft size={16} /></button>
        <button className="icon-button" title="Forward" onClick={() => void window.polyglot.browser.forward(platform)}><ChevronRight size={16} /></button>
        <button className="icon-button" title="Refresh" onClick={() => void window.polyglot.browser.refresh(platform)}><RotateCw size={15} /></button>
        <input value={address} onChange={(e) => setAddress(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void go()} aria-label="Address" />
        <button className="go-button" onClick={() => void go()}>Go</button>
        <div className="seg small"><button className={viewport === 'mobile' ? 'on' : ''} onClick={() => setViewport('mobile')}>Mobile</button><button className={viewport === 'desktop' ? 'on' : ''} onClick={() => setViewport('desktop')}>Desktop</button></div>
        <button className="primary-button" onClick={() => void capture(platform)}><Camera size={15} /> Capture this post</button>
      </div>
      <p className="hint wide">Sign in on the official site yourself — Polyglot never sees your password. Open a post, let its comments load, then press <b>Capture</b>.</p>
      <div className="nw-stage" ref={stageRef}>
        <div className={`nw-stage-inner ${viewport}`} ref={innerRef}>{loading && <span className="stage-loading">Opening {info.label}…</span>}</div>
      </div>
    </div>
  );
}
