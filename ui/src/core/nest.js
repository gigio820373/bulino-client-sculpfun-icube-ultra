// Disposizione automatica su un foglio, a scaffali (riquadri, non sagome incastrate).
/** boxes: [{id,w,h}] -> [{id,x,y}] oppure elenco di quelli che non entrano. */
export function arrange(boxes, W, H, gap = 2, margin = 0) {
  const placed = [], left = [], items = [...boxes].sort((a, b) => b.h - a.h || b.w - a.w), shelves = []; let y = margin;
  for (const b of items) {
    let s = shelves.find(s => s.x + b.w <= W - margin + 1e-6 && b.h <= s.h + 1e-6);
    if (!s && y + b.h <= H - margin + 1e-6 && margin + b.w <= W - margin + 1e-6) { s = { x: margin, y, h: b.h }; shelves.push(s); y += b.h + gap; }
    if (!s) { left.push(b.id); continue; }
    placed.push({ id: b.id, x: s.x, y: s.y }); s.x += b.w + gap;
  }
  return { placed, left };
}
export const fitCount = (w, h, W, H, gap, margin = 0) => ({ nx: Math.max(0, Math.floor((W - 2 * margin + gap + 1e-6) / (w + gap))), ny: Math.max(0, Math.floor((H - 2 * margin + gap + 1e-6) / (h + gap))) });
