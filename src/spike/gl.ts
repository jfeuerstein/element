/** Counts what really goes to the card and what stays there, by listening to the calls themselves: three.js uploads when it draws, not when it is told to, and says nothing about it. */
export interface Meter { /** bytes sent since it was last set to 0 */ sent: number; /** milliseconds spent in the calls that sent them */ ms: number; calls: number; buffers: number; textures: number }
export function meter(gl: WebGL2RenderingContext): Meter {
  const M: Meter = { sent: 0, ms: 0, calls: 0, buffers: 0, textures: 0 }, size = new Map<object, number>(), bound = new Map<number, WebGLBuffer | null>(), tex: { unit: number; at: Map<string, WebGLTexture | null> } = { unit: 0, at: new Map() }, G = gl as unknown as Record<string, (...a: any[]) => any>;
  const BYTES: Record<number, number> = { [gl.UNSIGNED_BYTE]: 1, [gl.HALF_FLOAT]: 2, [gl.FLOAT]: 4 }, CH: Record<number, number> = { [gl.RGBA]: 4, [gl.RED]: 1, [gl.RG]: 2, [gl.RGB]: 3 };
  const wrap = (n: string, f: (a: any[]) => void, timed = false) => { const o = G[n].bind(gl); G[n] = (...a: any[]) => { f(a); if (!timed) return o(...a); const t = performance.now(), r = o(...a); M.ms += performance.now() - t; return r; }; };
  const set = (o: object | null | undefined, n: number, kind: 'buffers' | 'textures') => { if (!o) return; M[kind] += n - (size.get(o) ?? 0); size.set(o, n); };
  wrap('bindBuffer', a => bound.set(a[0], a[1])); wrap('bindVertexArray', () => bound.delete(gl.ELEMENT_ARRAY_BUFFER)); wrap('bufferData', a => { const n = typeof a[1] === 'number' ? a[1] : a[1].byteLength; if (typeof a[1] !== 'number') M.sent += n; M.calls++; set(bound.get(a[0]), n, 'buffers'); }, true); wrap('bufferSubData', a => { M.sent += a[4] ? a[4] * (a[2].BYTES_PER_ELEMENT ?? 1) : a[2].byteLength; M.calls++; }, true); wrap('deleteBuffer', a => { if (a[0] && size.has(a[0])) { M.buffers -= size.get(a[0])!; size.delete(a[0]); } });
  wrap('activeTexture', a => { tex.unit = a[0]; }); wrap('bindTexture', a => tex.at.set(tex.unit + ':' + a[0], a[1])); const now = (t: number) => tex.at.get(tex.unit + ':' + t);
  const PIX: Record<number, number> = { [gl.RGBA8]: 4, [gl.SRGB8_ALPHA8]: 4, [gl.RGBA16F]: 8, [gl.R8]: 1, [gl.RG8]: 2, [gl.RGBA32F]: 16, [gl.DEPTH_COMPONENT24]: 4 };
  wrap('texStorage2D', a => { let n = 0, w = a[3], h = a[4]; for (let i = 0; i < a[1]; i++) { n += w * h * (PIX[a[2]] ?? 4); w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); } set(now(a[0]), n, 'textures'); });
  wrap('texImage2D', a => { if (a.length === 9) { const n = a[3] * a[4] * (PIX[a[2]] ?? 4); set(now(a[0]), n, 'textures'); if (a[8]) { M.sent += n; M.calls++; } } }, true);
  wrap('texSubImage2D', a => { if (a.length >= 9) M.sent += a[4] * a[5] * (CH[a[6]] ?? 4) * (BYTES[a[7]] ?? 1); M.calls++; }, true); wrap('deleteTexture', a => { if (a[0] && size.has(a[0])) { M.textures -= size.get(a[0])!; size.delete(a[0]); } });
  return M;
}
