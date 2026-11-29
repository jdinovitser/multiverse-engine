/** Share via native share sheet, otherwise download a plain-text file. Returns a truthful outcome message. */
export async function shareOrDownload(title: string, text: string, filename: string): Promise<string> {
  const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
  if (typeof nav.share === 'function') {
    try { await nav.share({ title, text }); return 'Shared using your device share sheet.'; }
    catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return 'Sharing was cancelled. Nothing was sent.'; }
  }
  try {
    const safe = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
    const blob = new Blob([safe], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename.replace(/[^a-z0-9-_]+/gi, '-').slice(0, 60) + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return `Downloaded ${a.download} — a text file you can send to anyone. No public link was created.`;
  } catch { return 'Could not share or download on this device.'; }
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm'));
