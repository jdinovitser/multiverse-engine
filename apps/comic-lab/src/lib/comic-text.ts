/** Split lettering without shrinking its type or introducing remote rendering. */
export function splitBubbleText(text: string, max = 160): string[] {
  if (!Number.isInteger(max) || max < 20 || max > 4000) throw new Error('Bubble length must be between 20 and 4000 characters.');
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let line = '';
  for (let word of words) {
    if (line && line.length + word.length + 1 > max) { chunks.push(line); line = ''; }
    while (word.length > max) { if (line) { chunks.push(line); line = ''; } chunks.push(word.slice(0, max)); word = word.slice(max); }
    if (word) line += (line ? ' ' : '') + word;
  }
  if (line) chunks.push(line);
  return chunks;
}
