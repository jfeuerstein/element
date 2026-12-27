// Water and colour on paper, laid with the 2D canvas: a pool of thin colour behind a figure, and the ragged edge of a small painting.
import type { RNG } from '../core/math';

type Ring = [number, number][];
/** A closed line grown more ragged with every round: between two points comes a third, pushed off the line. */
function ragged(P: Ring, R: RNG, rounds: number, k: number): Ring { for (let r = 0; r < rounds; r++) { const Q: Ring = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], o = (R.next() + R.next() - 1) * k, m = 0.35 + R.next() * 0.3; Q.push(a, [a[0] + dx * m - dy * o, a[1] + dy * m + dx * o]); }); P = Q; } return P; }
const trace = (g: CanvasRenderingContext2D, P: Ring) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
/** Many thin washes over each other, each of them run a little differently: dense in the middle, a dark rim where the water stood. */
export function wash(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, col: string, R: RNG, dense = 1) {
  const base: Ring = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2, k = 0.78 + R.next() * 0.34; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), once = ragged(base, R, 2, 0.32); g.save(); g.fillStyle = g.strokeStyle = col;
  for (let i = 0; i < 22; i++) { g.globalAlpha = 0.034 * dense; const s = 1.04 - i * 0.02; trace(g, ragged(once.map(([a, b]) => [x + (a - x) * s, y + (b - y) * s]), R, 3, 0.3)); g.fill(); } g.globalAlpha = 0.2 * dense; g.lineWidth = 1.6; trace(g, ragged(once, R, 3, 0.12)); g.stroke();
  for (let i = 0; i < 9; i++) { const a = R.next() * 6.28, d = 1.02 + R.next() * 0.3, r = 1.5 + R.next() * R.next() * 9; g.globalAlpha = 0.3 * dense; g.beginPath(); g.ellipse(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, r, r * 0.85, 0, 0, 7); g.fill(); } g.restore();
}
/** The shade somebody throws on the sheet: a few strokes under the feet. */
export function footing(g: CanvasRenderingContext2D, x: number, y: number, w: number, R: RNG, col = '#5b4a5c') { g.save(); g.fillStyle = col; for (let i = 0; i < 7; i++) { g.globalAlpha = 0.12; g.beginPath(); g.ellipse(x + (R.next() - 0.4) * w * 0.3, y + (R.next() - 0.5) * w * 0.05, w * (0.32 + R.next() * 0.2), w * (0.035 + R.next() * 0.03), 0, 0, 7); g.fill(); } g.restore(); }
/** Takes the straight edges off a picture: paint ends where the brush was lifted. */
export function lifted(c: HTMLCanvasElement, R: RNG) {
  const W = c.width, H = c.height, g = c.getContext('2d')!, m = document.createElement('canvas'); m.width = W; m.height = H; const q = m.getContext('2d')!, e = H * 0.035, P: Ring = []; const side = (x0: number, y0: number, x1: number, y1: number, n: number) => { for (let i = 0; i < n; i++) { const t = i / n; P.push([x0 + (x1 - x0) * t + (R.next() - 0.5) * e, y0 + (y1 - y0) * t + (R.next() - 0.5) * e]); } };
  side(e, e, W - e, e, 9); side(W - e, e, W - e, H - e, 7); side(W - e, H - e, e, H - e, 9); side(e, H - e, e, e, 7); trace(q, ragged(P, R, 4, 0.13)); q.fill();
  q.lineCap = 'round'; for (let i = 0; i < 30; i++) { /* dry ends of single strokes, left and right */ const L = R.next() < 0.5, y = e + R.next() * (H - 2 * e), l = e * (0.3 + R.next() * R.next() * 1.2), x = L ? e * 1.4 : W - e * 1.4; q.globalAlpha = 0.35 + R.next() * 0.65; q.lineWidth = 1 + R.next() * 5; q.beginPath(); q.moveTo(x, y); q.lineTo(L ? Math.max(1, x - l) : Math.min(W - 1, x + l), y + (R.next() - 0.5) * 4); q.stroke(); }
  g.save(); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); g.restore(); return c;
}
