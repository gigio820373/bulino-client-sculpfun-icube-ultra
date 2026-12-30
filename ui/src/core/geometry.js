// Geometria di base. Matrici affini [a,b,c,d,e,f] come in SVG/canvas.
// Convenzione documento: millimetri, origine in alto a sinistra, Y verso il basso.
// Convenzione macchina: millimetri, origine in basso a sinistra, Y verso l'alto (docToMachine).
export const I = [1, 0, 0, 1, 0, 0];
export const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export const translate = (x, y) => [1, 0, 0, 1, x, y];
export const scale = (x, y = x) => [x, 0, 0, y, 0, 0];
export const rotate = (deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
export const around = (m, cx, cy) => mul(mul(translate(cx, cy), m), translate(-cx, -cy));
export const det = (m) => m[0] * m[3] - m[1] * m[2];
export function invert(m) {
  const d = det(m);
  if (!isFinite(d) || Math.abs(d) < 1e-12) return null;
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
}
export const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export const angleOf = (m) => Math.atan2(m[1], m[0]) * 180 / Math.PI;
export const scaleX = (m) => Math.hypot(m[0], m[1]);
export const scaleY = (m) => Math.abs(det(m)) / (scaleX(m) || 1);

export const emptyBox = () => ({ x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
export const addPt = (b, x, y) => { if (x < b.x0) b.x0 = x; if (y < b.y0) b.y0 = y; if (x > b.x1) b.x1 = x; if (y > b.y1) b.y1 = y; return b; };
export const isEmpty = (b) => !(b.x1 >= b.x0 && b.y1 >= b.y0);
export const union = (a, b) => isEmpty(b) ? a : isEmpty(a) ? b : ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });
export const boxOfLines = (lines) => { const b = emptyBox(); for (const l of lines) for (const p of l.pts) addPt(b, p[0], p[1]); return b; };
export const boxCorners = (b) => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
export const transformBox = (b, m) => { const r = emptyBox(); for (const [x, y] of boxCorners(b)) addPt(r, ...apply(m, x, y)); return r; };

/** Documento (Y in basso) -> macchina (Y in alto), per un'area alta H mm. */
export const docToMachine = (x, y, H) => [x, H - y];
export const machineToDoc = (x, y, H) => [x, H - y];

/** true se il riquadro sta dentro l'area; tolleranza di un micron per gli arrotondamenti. */
export const inside = (b, w, h, tol = 1e-3) => !isEmpty(b) && b.x0 >= -tol && b.y0 >= -tol && b.x1 <= w + tol && b.y1 <= h + tol;

export const polyLength = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
export const polyArea = (pts) => { let s = 0; for (let i = 0, n = pts.length; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
export function pointInPoly(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
