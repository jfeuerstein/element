import type { Job, Jobs } from '../world/contract';

/** The one clock for load work. It asks each job for its next step only if the last step of that kind would still fit into what is left of the frame, so the limit holds without anybody having to know how fast this machine is. */
export class Clock implements Jobs {
  private list: { owner: string; job: Job; far: number; cost: number; name: string }[] = []; /** the longest single step so far, and whose it was */ worst = { ms: 0, name: '' }; /** how many steps there were, and how many of them took longer than they may */ steps = 0; slow = 0; /** how long the steps took, by whose they were and whether they sent anything */ by: Record<string, number[]> = {}; /** told of every step that took more than 3 ms */ late: ((name: string, start: number, ms: number) => void) | null = null; private usual = new Map<string, number>();
  add(owner: string, job: Job, far = 0, name = owner) { let i = this.list.length; while (i > 0 && this.list[i - 1].far > far) i--; this.list.splice(i, 0, { owner, job, far, cost: this.usual.get(name) ?? 0.5, name }); }
  drop(owner: string) { this.list = this.list.filter(q => q.owner !== owner); }
  has(owner: string) { return this.list.some(q => q.owner === owner); }
  get left() { return this.list.length; }
  run(ms: number, bytes: number) {
    const t0 = performance.now(); let sent = 0, t = t0;
    while (this.list.length) {
      const q = this.list[0]; if (t > t0 && (t - t0 + q.cost > ms || sent + this.next > bytes)) break; const r = q.job.next(), n = performance.now(), d = n - t, from = t; t = n; if (d > 3) this.late?.(q.name, from, d);
      q.cost = Math.max(d, q.cost * 0.9); this.usual.set(q.name, q.cost); this.steps++; if (d > 4) this.slow++; if (d > this.worst.ms) this.worst = { ms: d, name: q.name }; const b = r.value || 0; sent += b; (this.by[q.name + (b ? ', sending' : '')] ??= []).push(d); if (r.done) this.list.splice(this.list.indexOf(q), 1);
    }
    return { ms: t - t0, bytes: sent, left: this.list.length };
  }
  /** What a step may still send: no step in the spike sends more than this. */ private next = 260_000;
}
