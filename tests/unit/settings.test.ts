import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, applyPatch, resolveSettings } from '../../packages/settings/src';

describe('settings', () => {
  it('has privacy-first defaults', () => {
    expect(DEFAULT_SETTINGS.privacy.localOnlyMode).toBe(true);
    expect(DEFAULT_SETTINGS.privacy.keepClipboardHistory).toBe(false);
    expect(DEFAULT_SETTINGS.browser.allowMicrophoneCamera).toBe(false);
    expect(DEFAULT_SETTINGS.browser.allowNotifications).toBe(false);
    expect(DEFAULT_SETTINGS.language.confirmBeforeOnlineProcessing).toBe(true);
  });
  it('falls back to defaults for corrupt stored values, per section', () => {
    const s = resolveSettings({ browser: { zoomPercent: 9999 }, capture: { includeAuthors: false } });
    expect(s.browser.zoomPercent).toBe(100);
    expect(s.capture.includeAuthors).toBe(false);
    expect(resolveSettings('nonsense')).toEqual(DEFAULT_SETTINGS);
  });
  it('applies partial patches without losing other fields', () => {
    const next = applyPatch(DEFAULT_SETTINGS, { browser: { devicePreset: 'pixel' }, export: { defaultFormat: 'pdf' } });
    expect(next.browser.devicePreset).toBe('pixel');
    expect(next.browser.zoomPercent).toBe(100);
    expect(next.export.defaultFormat).toBe('pdf');
  });
  it('rejects invalid patch values', () => {
    const next = applyPatch(DEFAULT_SETTINGS, { browser: { devicePreset: 'toaster' } });
    expect(next.browser).toEqual(DEFAULT_SETTINGS.browser);
  });
});
