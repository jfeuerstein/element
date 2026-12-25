import type { Job, Jobs } from './contract';

/** What loading may take of a frame: so many milliseconds of script, and so many bytes sent to the card. The one place where this is said. */
export const FRAME = { ms: 3, bytes: 700_000 };
/** The one clock for load work. It asks for the next step only if the last step of that kind would still fit into what is left of the frame, so the limit holds without anybody having to know how fast this machine is. */
export class Clock implements Jobs {
  private list: { owner: string; job: Job; far: number; cost: number; name: string }[] = []; private usual = new Map<string, { ms: number; bytes: number }>(); /** every step so far, by its kind: how many, how many took longer than 4 ms, the longest */ log: Record<string, { n: number; over: number; worst: number; sum: number }> = {};
  /** `far`: the smaller, the sooner. `name` is the kind of work: steps of one kind take about as long as each other. */
  add(owner: string, job: Job, far = 0, name = owner) { let i = this.list.length; while (i > 0 && this.list[i - 1].far > far) i--; this.list.splice(i, 0, { owner, job, far, cost: this.usual.get(name)?.ms ?? 0.5, name }); }
  drop(owner: string) { this.list = this.list.filter(q => q.owner !== owner); }
  has(owner: string) { return this.list.some(q => q.owner === owner); }
  get left() { return this.list.length; }
  run(ms = FRAME.ms, bytes = FRAME.bytes) {
    const t0 = performance.now(); let sent = 0, t = t0; while (this.list.length) {
      const q = this.list[0], u = this.usual.get(q.name); if (t > t0 && (t - t0 + q.cost > ms || (sent > 0 && sent + (u?.bytes ?? 0) > bytes))) break; const r = q.job.next(), n = performance.now(), d = n - t, b = r.value || 0; t = n; sent += b;
      q.cost = Math.max(d, q.cost * 0.9); this.usual.set(q.name, { ms: q.cost, bytes: Math.max(b, (u?.bytes ?? 0) * 0.9) }); const l = (this.log[q.name] ??= { n: 0, over: 0, worst: 0, sum: 0 }); l.n++; l.sum += d; if (d > 4) l.over++; if (d > l.worst) l.worst = d; if (r.done) { const i = this.list.indexOf(q); if (i >= 0) this.list.splice(i, 1); }
    }
    return { ms: t - t0, bytes: sent, left: this.list.length };
  }
}
