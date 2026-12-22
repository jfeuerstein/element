/** Keyboard, mouse, trackpad and gamepad folded into named actions. */
export type Action = 'jump' | 'sprint' | 'rise' | 'strike' | 'use' | 'spy' | 'map' | 'journal' | 'mount' | 'ally' | 'pause' | 'down' | 'light' | 'fwd' | 'back' | 'left' | 'right';
export const DEFAULT_KEYS: Record<Action, string> = { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', sprint: 'ShiftLeft', rise: 'KeyQ', strike: 'KeyR', use: 'KeyE', spy: 'KeyF', map: 'KeyM', journal: 'KeyJ', mount: 'KeyG', ally: 'KeyC', down: 'KeyX', light: 'KeyT', pause: 'Escape' };
export const ACTION_NAMES: Record<Action, string> = { fwd: 'Move forward', back: 'Move back', left: 'Move left', right: 'Move right', jump: 'Jump, glide', sprint: 'Run fast', rise: 'Rise (travel move)', strike: 'Push', use: 'Talk, use', spy: 'Spyglass', map: 'Map', journal: 'Journal', mount: 'Whistle for Button', ally: 'Companion assist', down: 'Let go, drop', light: 'Lamp', pause: 'Pause' };
const PAD: Partial<Record<Action, number>> = { jump: 0, down: 1, use: 2, rise: 3, ally: 4, strike: 5, spy: 6, sprint: 7, map: 8, pause: 9, light: 10, mount: 12, journal: 13 };
export class Input {
  keys = { ...DEFAULT_KEYS }; held = new Set<string>(); private prev = new Set<Action>(); private now = new Set<Action>(); mdx = 0; mdy = 0; locked = false; drag = false; /** The browser would not capture the mouse (some hosted pages refuse): look follows the bare pointer and turns at the screen edge. */ refused = false; private want = false; private px = 0.5; private py = 0.5; wheel = 0; sens = 1; invert = false; lx = 0; ly = 0; padUsed = false; private rx = 0; private ry = 0; onLockLost = () => {}; enabled = true; virtual = new Set<Action>(); vx = 0; vy = 0; private taps = new Set<string>();
  constructor(public el: HTMLElement) {
    addEventListener('keydown', e => { if ((e.target as HTMLElement)?.tagName === 'INPUT') return; if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code) && this.enabled) e.preventDefault(); if (e.metaKey || e.ctrlKey) return; if (!e.repeat) this.taps.add(e.code); this.held.add(e.code); this.padUsed = false; });
    addEventListener('keyup', e => { this.held.delete(e.code); if (e.key === 'Meta') this.held.clear(); }); addEventListener('blur', () => this.held.clear());
    el.addEventListener('mousedown', e => { this.held.add('Mouse' + e.button); this.taps.add('Mouse' + e.button); if (!this.locked) { this.drag = true; if (this.want) this.lock(); } this.padUsed = false; }); addEventListener('mouseup', e => { this.held.delete('Mouse' + e.button); this.drag = false; }); el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => { this.px = e.clientX / innerWidth; this.py = e.clientY / innerHeight; if (this.locked || this.drag || (this.refused && this.want)) { if (Math.abs(e.movementX) < 400) { this.mdx += e.movementX; this.mdy += e.movementY; } } }); el.addEventListener('wheel', e => { this.wheel += e.deltaY; e.preventDefault(); }, { passive: false });
    document.addEventListener('pointerlockerror', () => { this.refused = true; }); document.addEventListener('mouseleave', () => { this.px = this.py = 0.5; });
    document.addEventListener('pointerlockchange', () => { const was = this.locked; this.locked = document.pointerLockElement === el; if (this.locked) { this.refused = false; this.drag = false; } if (was && !this.locked) this.onLockLost(); });
  }
  lock() { this.want = true; const no = () => { if (!this.locked) this.refused = true; }; try { const f = (this.el as any).requestPointerLock; if (!f) return no(); f.call(this.el)?.catch?.(no); } catch { no(); } }
  unlock() { this.want = false; if (document.pointerLockElement) document.exitPointerLock(); }
  poll(dt: number) {
    this.prev = this.now; const n = new Set<Action>(this.virtual), K = this.keys; for (const a in K) { const c = K[a as Action]; if (this.held.has(c) || this.taps.has(c)) n.add(a as Action); } const M: [string, Action][] = [['Mouse0', 'strike'], ['Mouse2', 'rise'], ['ShiftRight', 'sprint'], ['Tab', 'map'], ['KeyP', 'pause']]; for (const [c, a] of M) if (this.held.has(c) || this.taps.has(c)) n.add(a); this.taps.clear();
    let x = (n.has('right') ? 1 : 0) - (n.has('left') ? 1 : 0) + this.vx, y = (n.has('fwd') ? 1 : 0) - (n.has('back') ? 1 : 0) + this.vy; const H = (c: string) => (this.held.has(c) ? 1 : 0); this.rx = (H('ArrowRight') - H('ArrowLeft')) * 0.8; this.ry = (H('ArrowDown') - H('ArrowUp')) * 0.7;
    if (this.refused && this.want && !this.locked) { const e = (v: number) => (v < 0.09 ? -(0.09 - v) / 0.09 : v > 0.91 ? (v - 0.91) / 0.09 : 0); this.rx += e(this.px) * 0.8; this.ry += e(this.py) * 0.4; }
    const p = navigator.getGamepads?.().find(g => g && g.connected && g.mapping === 'standard'); if (p) { const dz = (v: number) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84); const ax = dz(p.axes[0]), ay = dz(p.axes[1]); if (ax || ay) { x = ax; y = -ay; this.padUsed = true; } this.rx += dz(p.axes[2]); this.ry += dz(p.axes[3]); for (const a in PAD) if (p.buttons[PAD[a as Action]!]?.pressed) { n.add(a as Action); this.padUsed = true; } }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.lx = x; this.ly = y; this.now = n; for (const a of n) if (!this.prev.has(a)) this.edges.add(a); this.lookX = (this.mdx * 0.0023 + this.rx * dt * 3) * this.sens; this.lookY = (this.mdy * 0.0021 + this.ry * dt * 2.1) * this.sens * (this.invert ? -1 : 1); this.mdx = this.mdy = 0; this.wheelNow = this.wheel; this.wheel = 0;
  }
  lookX = 0; lookY = 0; wheelNow = 0;
  down(a: Action) { return this.now.has(a); } hit(a: Action) { return this.now.has(a) && !this.prev.has(a); }
  /** Presses since the last drawn frame, for code that runs once per frame rather than once per step. */
  edges = new Set<Action>(); tapped(a: Action) { return this.edges.has(a); }
  /** Forget everything held, e.g. when a menu opens. */
  flush() { this.prev = new Set([...this.now, ...(Object.keys(this.keys) as Action[])]); this.now = new Set(this.prev); this.edges.clear(); this.mdx = this.mdy = 0; }
  label(a: Action) { if (this.padUsed) return ({ 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'View', 9: 'Menu', 10: 'L3', 12: 'D-pad up', 13: 'D-pad down' } as any)[PAD[a] ?? -1] ?? a; return keyName(this.keys[a]); }
}
export const keyName = (c: string) => c.replace('Key', '').replace('Digit', '').replace('ShiftLeft', 'Shift').replace('ShiftRight', 'Right Shift').replace('Escape', 'Esc').replace('Arrow', '').replace('Mouse0', 'Click').replace('Mouse2', 'Right click');
