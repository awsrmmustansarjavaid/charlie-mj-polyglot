/** Writes through the main process (the app never reads the clipboard). Falls back to the web API in dev. */
export async function copyText(text: string): Promise<void> {
  try { await window.polyglot.clipboard.writeText(text); }
  catch { await navigator.clipboard.writeText(text); }
}
