import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText, useWorkspace } from '../../services/content-service';

interface Props { text: string | (() => string); label?: string; title?: string; compact?: boolean; className?: string; disabled?: boolean }

/** One-click copy with visible confirmation. Used for captions, individual comments and bulk actions. */
export function CopyButton({ text, label, title, compact, className = '', disabled }: Props) {
  const [done, setDone] = useState(false);
  const setNotice = useWorkspace((s) => s.setNotice);
  async function onClick(e: React.MouseEvent): Promise<void> {
    e.stopPropagation();
    const value = typeof text === 'function' ? text() : text;
    if (!value) { setNotice('Nothing to copy.'); return; }
    await copyText(value);
    setDone(true); setNotice(`Copied ${value.length.toLocaleString()} characters.`);
    window.setTimeout(() => setDone(false), 1400);
  }
  return (
    <button type="button" className={`copy-btn ${compact ? 'compact' : ''} ${done ? 'done' : ''} ${className}`} onClick={onClick} title={title ?? label ?? 'Copy'} disabled={disabled}>
      {done ? <Check size={compact ? 13 : 14} /> : <Copy size={compact ? 13 : 14} />}
      {label && <span>{done ? 'Copied' : label}</span>}
    </button>
  );
}
