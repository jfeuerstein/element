// Bo's maps, drawn as he draws them: from the back of a harbour notice, without a word, one small Bo for each Bo of the way. North is at the top, and north is whatever he has put there.
type G = CanvasRenderingContext2D;
export type North = 'tea' | 'zhan' | 'ship' | 'candle' | 'yun';
const W = 620, H = 720, U = 12.2, INKS = ['#7d5688', '#3d4a63', '#a9482f'];
/** `ahead` and `right` in Bos, seen by somebody who stands at the start and looks to his north. `up`: the last one points at the sky. */
export interface BoMap { north: North; ahead: number; right: number; up?: boolean }

export function boMap(m: BoMap): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = W * 2; c.height = H * 2; g.scale(2, 2); g.lineCap = g.lineJoin = 'round'; let sd = 7; const j = (a: number) => ((sd = (sd * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * a;
  /** A child's line: twice, and not quite in the same place. */ const line = (p: number[][], w = 2.4, twice = true) => { for (let k = 0; k < (twice ? 2 : 1); k++) { g.lineWidth = w * (k ? 0.6 : 1); g.beginPath(); p.forEach(([x, y], i) => { const a = x + j(0.9), b = y + j(0.9); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke(); } };
  const ring = (x: number, y: number, r: number, w = 2.4) => line(Array.from({ length: 13 }, (_, i) => [x + Math.sin((i / 12) * 6.3) * r, y - Math.cos((i / 12) * 6.3) * r * 0.95]), w), at = (x: number, y: number, a: number, f: () => void, k = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); f(); g.restore(); };
  // the paper, and what is printed on the other side of it, showing through
  g.fillStyle = '#e8dabb'; g.fillRect(0, 0, W, H); g.fillStyle = '#d8c7a2'; for (const y of [H * 0.34, H * 0.67]) g.fillRect(0, y, W, 2); g.fillRect(W * 0.5, 0, 2, H); g.strokeStyle = '#b9a98866'; for (let i = 0; i < 17; i++) { g.lineWidth = i ? 5 : 11; const y = 70 + i * 36, a = 60 + (i % 5 === 4 ? 210 : 0), b = W - 60 - ((i * 37) % 60); g.setLineDash(i ? [22, 7, 34, 9, 13, 8] : []); g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); } g.setLineDash([]);
  /** One Bo, lying: his feet at the origin, his head at the far end. */ const bo = (i: number) => { g.strokeStyle = g.fillStyle = INKS[i % 5 === 4 ? 2 : i % 2]; g.lineWidth = 1.9; g.beginPath(); g.moveTo(-3.4, -0.7); g.lineTo(0, -4.2); g.lineTo(3.4, -0.7); g.moveTo(0, -4.2); g.lineTo(0, -7.6); g.moveTo(-4.6, -4.6); g.lineTo(0, -6.8); g.lineTo(4.6, -4.6); g.stroke(); g.beginPath(); g.arc(0, -9.6, 2.5, 0, 7); g.fill(); };
  // how it lies on the sheet: his north above, the start where there is room for the rest
  const dy = -m.ahead * U, dx = m.right * U, top = 128, y0 = dy < 0 ? H - 74 : Math.max(top + 32, 168), sum = Math.abs(dx), x0 = Math.abs(dx) < 60 ? W * 0.52 : dx < 0 ? Math.min(W - 78, W / 2 + sum / 2) : Math.max(78, W / 2 - sum / 2), k = Math.min(1, dy < 0 ? (y0 - top - 40) / -dy : dy > 0 ? (H - 80 - y0) / dy : 1), n = Math.round(Math.abs(m.ahead)), r = Math.round(Math.abs(m.right)), half = Math.abs(m.right) % 1 > 0;
  const down = dy > 0 ? 1 : -1; for (let i = 0; i < n; i++) at(x0 + j(1.1), y0 + down * i * U * k, down > 0 ? Math.PI + j(0.05) : j(0.05), () => bo(i), k); const x1 = x0, y1 = y0 + dy * k, side = dx < 0 ? -1 : 1; for (let i = 0; i < r; i++) at(x1 + side * i * U * k, y1 + j(1.1), (side * Math.PI) / 2 + j(0.05), () => bo(i), i === r - 1 && half ? k * 0.55 : k); const x2 = x1 + side * r * U * k, y2 = y1;
  // the start: a well
  g.strokeStyle = INKS[1]; at(x0 + (dx < 0 ? 26 : -26), y0 + 2, 0, () => { ring(0, 0, 13); ring(0, 0, 8, 1.6); line([[-13, 0], [-13, -20], [0, -29], [13, -20], [13, 0]]); });
  // how many, in figures; he turns the three round
  g.strokeStyle = INKS[2]; const DIG: Record<string, number[][]> = { 0: [[5, 0], [1, 4], [0, 10], [2, 16], [6, 17], [10, 13], [10, 5], [5, 0]], 1: [[2, 4], [6, 0], [6, 17]], 2: [[0, 4], [4, 0], [9, 2], [9, 7], [0, 17], [10, 16]], 3: [[9, 1], [3, 0], [1, 4], [6, 8], [1, 10], [2, 16], [9, 16]], 4: [[7, 17], [7, 0], [0, 11], [11, 11]], 5: [[9, 0], [1, 0], [1, 7], [7, 7], [10, 12], [6, 17], [0, 15]], 6: [[8, 0], [2, 6], [0, 13], [5, 17], [9, 13], [6, 9], [1, 11]], 7: [[0, 0], [10, 0], [4, 17]], 8: [[5, 8], [1, 4], [5, 0], [9, 4], [5, 8], [0, 13], [5, 17], [10, 13], [5, 8]], 9: [[9, 5], [5, 8], [0, 5], [4, 0], [9, 3], [8, 17]] }, num = (v: number, x: number, y: number) => [...String(v)].forEach((d, i) => line(DIG[d].map(([a, b]) => [x + i * 17 + a * 1.25, y + b * 1.25]), 3));
  if (n > 2) num(n, x0 + (dx < 0 ? 18 : -56), y0 + (dy * k) / 2 - 10); if (r > 2) num(r, (x1 + x2) / 2 - 16, y1 + (down > 0 ? 20 : -44));
  // where it is
  g.strokeStyle = g.fillStyle = INKS[2]; if (m.up) at(x2 - 4, y2 + 2, 0, () => { ring(0, -50, 9); line([[0, -41], [0, -18]]); line([[-9, 0], [0, -18], [9, 0]]); line([[-12, -26], [0, -35], [7, -56], [10, -74]]); line([[5, -68], [10, -76], [15, -67]]); }); else at(x2 + side * 16, y2, 0, () => { ring(0, 0, 8); line([[-14, -14], [-10, -10]]); line([[14, -14], [10, -10]]); line([[0, -20], [0, -13]]); });
  // his north
  g.strokeStyle = INKS[0]; at(Math.min(W - 90, Math.max(90, x0)), 78, 0, () => {
    if (m.north === 'tea') { line([[-26, -8], [-22, 22], [22, 22], [26, -8], [-26, -8]]); line([[26, -2], [40, -12], [44, -8]]); line([[-26, 0], [-38, -2], [-36, 14], [-24, 14]]); line([[-18, -10], [0, -18], [18, -10]]); ring(0, -22, 3); for (const x of [-12, 2, 16]) line([[x, -30], [x + 5, -38], [x - 2, -46], [x + 4, -55]], 2); }
    if (m.north === 'zhan') { ring(0, -26, 11); line([[-11, -30], [0, -44], [11, -30]]); line([[0, -15], [0, 10]]); line([[-10, 32], [0, 10], [10, 32]]); line([[-14, -2], [0, -8], [22, -4]]); line([[22, -54], [22, 32]], 3); line([[17, -46], [22, -58], [27, -46]]); }
    if (m.north === 'ship') { line([[-40, 4], [-28, 26], [28, 26], [44, 0], [-40, 4]]); line([[0, 2], [0, -56]], 3); line([[4, -52], [34, -8], [4, -6]]); line([[-50, 34], [-38, 30], [-26, 34], [-14, 30], [-2, 34], [10, 30], [22, 34], [34, 30], [46, 34]], 2); }
    if (m.north === 'candle') { line([[-12, 34], [-9, -26], [9, -26], [12, 34], [-12, 34]]); line([[-14, -26], [14, -26]]); line([[-7, -28], [0, -56], [7, -28]]); for (const a of [-1, 0, 1]) line([[a * 22, -46], [a * 32, -52]], 2); }
    if (m.north === 'yun') { ring(0, -24, 11); ring(0, -39, 5); line([[-9, -44], [10, -36]], 2); line([[0, -13], [-16, 32], [16, 32], [0, -13]]); line([[-18, 6], [-3, -6], [3, -6], [20, 2]]); for (const x of [-34, 34]) line([[x, 28], [x + 8, 20]], 2); }
    /* and an arrow, so that nobody turns the paper round */ g.strokeStyle = INKS[1]; line([[58, 26], [58, -34]]); line([[50, -22], [58, -36], [66, -22]]);
  });
  // the goat
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.strokeStyle = '#000'; for (const [x, y, q] of [[W - 6, H + 2, 40], [W - 44, H + 6, 26], [W + 6, H - 44, 28], [W - 34, H - 24, 20]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; return c;
}
