/**
 * Right-to-left detection for Arabic, Urdu, Persian, Hebrew and related scripts.
 * Used so DOCX/HTML/PDF paragraphs are given the correct base direction.
 */
const RTL_CHAR = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const LTR_CHAR = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/;

/** True when the first strongly-directional character is right-to-left. */
export function isRtlText(text: string): boolean {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return true;
    if (LTR_CHAR.test(ch)) return false;
  }
  return false;
}

/** The three-state value used for the HTML `dir` attribute. */
export function textDirection(text: string): 'rtl' | 'ltr' {
  return isRtlText(text) ? 'rtl' : 'ltr';
}
