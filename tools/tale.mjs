// Plays one side story with the keys a person has, at the pace of somebody who reads, and says how long it took. usage: node tools/tale.mjs <tale> <walk|all> [middle|after] [url]
// PICS=<folder> also saves what the player sees at the places a walk names, and with LINES=1 at every line that is spoken. A walk is what one kind of player does; the next tale adds its walks to WALKS.
import { readFileSync, mkdirSync } from 'node:fs';
import { open } from './browser.mjs';
const [tale = 'bell', which = 'all', start = 'middle', url = 'http://127.0.0.1:5199/'] = process.argv.slice(2), PICS = process.env.PICS;

/** How a save looks for the players this tale is for. */
const SAVES = {
  middle: { s: { ally: 'tavik', day: 4, pages: { harbour: 'seal', flats: 'amend' } }, f: { begun: 1, glass: 1, open: 1, chose: 1, q: 'open', t_noro: 1, c_ledger: 1, t_ommi: 1, t_dalt: 1, h_flats_a: 1, h_flats_b: 1, t_ruyen: 1, t_tavik: 1 } },
  after: { s: { ally: '', day: 31, pages: { harbour: 'seal', flats: 'publish', magpie: 'amend', terns: 'seal', tollgate: 'amend', mirror: 'seal', fold: 'publish', windharp: 'amend' }, keys: ['guo', 'tenpa'] }, f: { begun: 1, glass: 1, open: 1, chose: 1, q: 'free', fin: 1, guo: 1, tenpa: 1, t_noro: 1, c_ledger: 1, t_ommi: 1, t_dalt: 1, h_flats_a: 1, h_flats_b: 1, t_ruyen: 1 } },
};
// In a walk: k.talk(who, ...answers), k.look(label, [x, y, z], ...answers), k.go(x, z), k.wait(why, until, most), k.pic(name), k.film(name, pictures, seconds between), k.ok(what, is it so), k.time(hour), k.days(n); k.hand = [[lit, dark], …] is what the hands do at a lamp. FILM=<seconds> also takes a picture every so often while a scene is on.
const WALKS = {
  bell: {
    at: [157.5, 546.5], hour: 9.6, /* the two people, for counting how often one goes from the one to the other */ shores: [[152, 545, 45], [98, 308, 45]],
    // up from the water by the ledges, and to one side of the bell
    help: `const me = g.tales.side.get('bell'); k.peek = () => JSON.stringify(me.peek()); k.what = () => me.peek().at; k.up = function* () { yield* k.go(27, 397.5, 'the shore by the steeple'); yield* k.steer(18.4, 401.9, 0.9, 40, p => p.y > 0.7); if (g.pl.p.y < 5.8) yield* k.climb(20, 404, 6, 60); };
      k.round = function* () { yield* k.go(84, 306, 'round the rocks'); };
      k.down = function* () { for (const [x, z, y] of [[20.6, 402.4, 4.3], [18.9, 402.5, 4.3], [20.5, 401.3, 2.2], [18.4, 402.1, 1]]) { yield* k.steer(x, z, 0.45, 8); yield* k.rest(0.8); } g.yaw = 0.5; g.pitch = -0.05; };`,
    thorough: function* (k, g) {
      yield* k.talk('noro', 0, 0, 0); yield* k.go(112, 322, 'the tide post'); yield* k.pic('1_post'); yield* k.look(/tide post/, [110, 0.4, 318], 0); yield* k.film('2_tip', 6, 0.6);
      yield* k.wait('the late bell', () => g.s.flags.w_bell_seen, 40); yield* k.pic('3_fifteen'); yield* k.look(/tide post/, [110, 0.4, 318]); yield* k.talk('ommi', 0, 0, 0); yield* k.pic('4_pole');
      yield* k.up(); yield* k.pic('5_up'); yield* k.look(/bell weight/, [22.7, 6, 405], 2); yield* k.down(); yield* k.go(84, 306, 'round the rocks'); yield* k.talk('ommi', 1, 0); yield* k.talk('noro', 1, 0, 1);
      k.hand = [[0.5, 0.4], [0.5, 0.4], [0.5, 0.4], [1.3, 0.4]]; yield* k.look(/Wait for the lamps/, [149.3, 5.6, 544.3], 0, 1); yield* k.pic('7_ten'); k.ok('four flashes', g.s.flags.w_bell_sent_s === 4); yield* k.talk('noro'); yield* k.talk('ommi', 0); yield* k.talk('ommi'); yield* k.time(9); yield* k.go(103, 321, 'the boat'); yield* k.pic('8_boat'); k.ok('ending 2', g.s.flags.tale_bell === 2); k.ok('the bell is right', !g.tales.is('bell_late'));
    },
    hurried: function* (k, g) {
      yield* k.talk('noro', 3); yield* k.up(); yield* k.look(/bell weight/, [22.7, 6, 405], 0, 1, 0); k.ok('it is awake', g.tales.is('bell_late')); yield* k.down(); yield* k.wait('the pup to come down', () => g.s.flags.tale_bell, 60); yield* k.rest(3); yield* k.pic('9_gone'); yield* k.talk('noro'); yield* k.talk('ommi'); yield* k.talk('noro'); k.ok('ending 1', g.s.flags.tale_bell === 1); k.ok('the bell is right', !g.tales.is('bell_late'));
    },
    contrary: function* (k, g) {
      yield* k.talk('ommi'); yield* k.up(); yield* k.look(/bell weight/, [22.7, 6, 405], 1); yield* k.talk('ommi'); yield* k.up(); yield* k.look(/bell weight/, [22.7, 6, 405], 0, 2); yield* k.pic('10_mother'); yield* k.look(/over the edge/, [19.5, 6.3, 403.5], 1); k.ok('she has gone', !g.tales.is('mother')); yield* k.look(/bell weight/, [22.7, 6, 405], 0, 1, 1); yield* k.down(); yield* k.talk('noro', 1, 0); yield* k.talk('ommi', 3); yield* k.talk('ommi');
      yield* k.up(); yield* k.look(/bell weight/, [22.7, 6, 405], 0, 1, 0); yield* k.down(); k.stare(24); yield* k.wait('the pup to come down', () => g.s.flags.tale_bell, 90); yield* k.talk('noro'); yield* k.talk('ommi'); k.ok('ending 1', g.s.flags.tale_bell === 1);
    },
    week: function* (k, g) {
      yield* k.talk('noro', 0, 3); yield* k.go(112, 322, 'the tide post'); yield* k.look(/tide post/, [110, 0.4, 318], 1); k.log('away for a week'); yield* k.days(7); g.pl.place(157.5, 6, 546.5, 0); yield* k.reload(); k.notes(); yield* k.talk('noro'); yield* k.look(/tide post/, [110, 0.4, 318], 0); yield* k.wait('the late bell', () => g.s.flags.w_bell_seen, 40); yield* k.talk('noro', 0); yield* k.up(); yield* k.look(/bell weight/, [22.7, 6, 405], 2); yield* k.down(); yield* k.talk('noro', 0, 1, 0); yield* k.talk('ommi', 2); yield* k.look(/Wait for the lamps/, [98, 2.4, 300], 0, 2);
      k.log('away for another week and more'); yield* k.days(10); yield* k.reload(); k.notes(); yield* k.talk('noro'); yield* k.talk('ommi'); k.ok('ending 2', g.s.flags.tale_bell === 2); k.ok('the bell is right', !g.tales.is('bell_late'));
    },
  },
  stone: {
    at: [-97, 337], hour: 9.2, shores: [[-128, 322, 14], [-86, 367, 12]], f: { t_bo: 1, t_pell: 1, t_yun: 1, h_harbour_a: 1, h_harbour_b: 1 },
    // k.flat: how far down he has to be before the hand with the chalk moves, and how long it takes to
    help: `const w0 = (x, z) => g.w.t.height(x, z), me = g.tales.side.get('stone'); k.peek = () => JSON.stringify(me.peek()); k.flat = [1, 0.22]; let lying = 0, done = false; k.auto = () => { if (g.state !== 'cine') return; const l = me.peek().lie; if (l < 0.1) { lying = 0; done = false; } if (l >= k.flat[0] && !done && (lying += 1 / 30) > k.flat[1]) { done = true; __bot.tap('use'); } };
      k.count = function* () { yield* k.go(-126.4, 322.4, 'the well'); yield* k.go(-84.4, 322.4, 'thirty-five down, round the stalls'); k.log('      ' + k.peek()); };
      k.up = function* () { yield* k.go(-87.9, 363.2, 'the foot of the crane'); yield* k.climb(-87.9, 366.8, 15, 60); };`,
    thorough: function* (k, g) {
      yield* k.pic('1_road'); yield* k.go(-112, 329, 'along the crosses'); yield* k.pic('2_square'); k.ok('it was noticed', g.s.flags.w_stone_odd); yield* k.talk('bo', 0, 0, 0, 0, 0); k.ok('ten Bos', g.s.flags.w_stone_tea === 10); yield* k.pic('3_chalk'); yield* k.talk('pell', 0);
      yield* k.count(); yield* k.look(/chalk cross/, [g.pl.p.x, g.pl.p.y, g.pl.p.z]); yield* k.go(-84.4, 366.8, 'thirty-seven to the left'); yield* k.pic('4_foot'); k.log('      ' + k.peek()); yield* k.look(/iron/, [-84.4, 2, 366.8]); yield* k.up(); yield* k.look(/pebble/, [-87.3, 15.4, 366.4], 0); yield* k.pic('5_top');
      yield* k.talk('bo', 0, 1, 0, 1); k.ok('ending 2', g.s.flags.tale_stone === 2); yield* k.talk('yun', 0, 1); yield* k.days(1); yield* k.go(-88, 359, 'the rope'); yield* k.pic('6_rail'); yield* k.talk('yun'); yield* k.days(3); yield* k.talk('bo'); yield* k.talk('bo'); yield* k.look(/Look closer/, [-67, 2, 363]); yield* k.talk('bo');
    },
    hurried: function* (k, g) { yield* k.up(); yield* k.look(/pebble/, [-87.3, 15.4, 366.4], 0); yield* k.talk('bo', 1, 0, 1, 0); k.ok('ending 1', g.s.flags.tale_stone === 1); yield* k.talk('bo'); },
    contrary: function* (k, g) {
      k.flat = [0.45, 0]; yield* k.talk('bo', 1, 0, 2, 2); k.ok('more than ten', g.s.flags.w_stone_tea > 10); yield* k.go(-167.5, 367, 'the wrong tree'); yield* k.look(/tree/, [-170.8, w0(-170.8, 364.4), 364.4]); yield* k.up(); yield* k.look(/pebble/, [-87.3, 15.4, 366.4], 1); yield* k.talk('bo'); yield* k.talk('yun', 1); yield* k.up(); yield* k.look(/pebble/, [-87.3, 15.4, 366.4], 0); yield* k.talk('bo', 2, 0, 1, 0); k.ok('ending 1', g.s.flags.tale_stone === 1);
    },
    week: function* (k, g) {
      yield* k.talk('bo', 1, 1); yield* k.talk('bo', 0, 0, 0, 0); k.log('away for a week'); yield* k.days(7); yield* k.reload(); k.notes(); yield* k.go(-84.4, 366.8, 'the crane'); yield* k.look(/iron/, [-84.4, 2, 366.8]); yield* k.time(19); yield* k.look(/until morning/, [-82.8, 2, 372]); yield* k.rest(1); yield* k.pic('7_morning'); yield* k.talk('yun', 0); yield* k.up(); yield* k.look(/pebble/, [-87.3, 15.4, 366.4], 0); k.log('and for another'); yield* k.days(7); yield* k.reload(); k.notes(); yield* k.talk('bo', 1, 0, 2, 0); k.ok('ending 1', g.s.flags.tale_stone === 1);
    },
  },
};

/** Runs in the page. */
const PAGE = () => {
  const g = __g, B = __bot, I = g.inp, k = (B.k = { t: { read: 0, walk: 0, wait: 0, scene: 0 }, lines: 0, words: 0, waits: [], bad: [], out: [], crossed: 0 }), D = 1 / 30; let co, picks = null, dwell = 0, last = '', frames = 0, want = null, waiting = false;
  k.log = t => B.log.push(`${Math.floor(frames * D / 60)}:${String(Math.floor(frames * D) % 60).padStart(2, '0')} ${t}`); k.ok = (what, is) => { k.log((is ? 'yes: ' : 'NO: ') + what); if (!is) k.bad.push(what); }; const free = () => g.state === 'play';
  k.rest = function* (s) { for (let i = 0; i < s / D; i++) yield; }; k.quiet = function* () { let n = 0; while (n < 6) { n = free() ? n + 1 : 0; yield; } };
  k.pic = function* (n) { yield* k.rest(0.5); want = n; yield; }; k.film = function* (n, c, s) { for (let i = 0; i < c; i++) { want = n + '_' + i; yield; yield* k.rest(s); } };
  k.go = function* (x, z, why = '') { yield* k.quiet(); const y = Math.max(g.w.t.height(x, z), g.w.ph.ground(x, z, 3, 1).y); yield* B.go(x, y, z, 1.6, why); };
  /** Straight there, over whatever is in the way, until near enough. */
  k.steer = function* (x, z, near, sec, stop) { const p = g.pl.p; for (let t = 0; t < sec; t += D) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < near || stop?.(p)) break; if (free()) { g.yaw = Math.atan2(-dx, -dz); g.pitch = -0.1; I.vy = Math.min(1, Math.max(0.35, d / 1.5)); I.vx = 0; } else I.vy = 0; yield; } I.vx = I.vy = 0; };
  k.climb = function* (x, z, y, sec) { const p = g.pl.p; for (let t = 0; t < sec && !(p.y > y - 0.4 && g.pl.mode === 'ground'); t += D) { const dx = x - p.x, dz = z - p.z; if (g.pl.mode !== 'climb') g.yaw = Math.atan2(-dx, -dz); I.vy = 1; I.vx = 0; if (g.pl.mode === 'ground' && (t * 30 | 0) % 40 === 39) B.tap('jump'); yield; } I.vy = 0; if (p.y < y - 0.5) k.bad.push(`did not get up: ${p.toArray().map(v => v.toFixed(1))} ${g.pl.mode}`); };
  k.wait = function* (why, f, most) { const t0 = frames; waiting = true; while (!f() && (frames - t0) * D < most) { if (k.eyes > 0) k.watch(); if (!((frames - t0) % 90)) k.log('      ' + k.peek()); yield; } waiting = false; const s = (frames - t0) * D; k.eyes = 0; k.waits.push([why, Math.round(s)]); k.log(`waited ${s.toFixed(0)} s for ${why}`); if (!f()) k.bad.push('waited in vain for ' + why); yield* k.quiet(); };
  /** Somebody who cannot take their eyes off it, for so many seconds; then they look away. */ k.stare = s => { k.eyes = s; }; k.peek = () => ''; k.watch = () => { const q = k.what?.(); k.eyes -= D; if (!q) return; const p = g.pl.p; g.yaw = Math.atan2(-(q.x - p.x), -(q.z - p.z)) + (k.eyes <= 0 ? Math.PI : 0); g.pitch = k.eyes <= 0 ? -0.1 : 0.3; };
  k.say = function* (list) { picks = list; yield* k.quiet(); if (picks.length) k.bad.push('answers left over: ' + picks); picks = null; };
  k.talk = function* (id, ...a) { yield* k.quiet(); k.log('to ' + id); picks = a; yield* B.talkTo(id); yield* k.say(picks); };
  k.look = function* (re, [x, y, z], ...a) { yield* k.quiet(); k.log('look: ' + re.source); picks = a; const ok = f => f && re.test(f.label); if (Math.abs(g.pl.p.y - y) > 2.5 || Math.hypot(g.pl.p.x - x, g.pl.p.z - z) > 8) yield* B.go(x, y, z, 1.8, re.source); if (!ok(g.use)) yield* k.steer(x, z, 0.8, 4, () => ok(g.use)); if (!(yield* B.useAt(u => re.test(u.label), re.source))) k.bad.push('nothing to look at: ' + re.source); yield* k.say(picks); };
  k.time = function* (h) { yield* k.quiet(); if (g.w.hour > h) g.s.day++; g.w.hour = h; yield* k.rest(1); }; k.days = function* (n) { yield* k.quiet(); g.s.day += n; g.w.hour = 9; yield* k.rest(1); };
  k.reload = function* () { g.save(); g.pause(); [...document.querySelectorAll('.pause button')].find(b => /quit/i.test(b.textContent)).click(); [...document.querySelectorAll('.title .menu button')].find(b => /Continue/.test(b.textContent)).click(); yield* k.rest(1); yield* k.quiet(); k.log('closed and opened again, day ' + g.s.day); };
  k.notes = () => { for (const n of g.tales.notes()) k.log(`notebook: ${n.title}: ${n.text}`); };
  /** Hands on the shutter: the same flashes again, each time the lamp is theirs. */ k.hand = null; let handT = -1; k.press = () => { const K = I.keys.use; if (g.state !== 'cine' || !k.hand) { if (handT >= 0) { I.held.delete(K); handT = -1; } return; } if (handT < 0) { if (!/for as long as you do/.test(document.querySelector('.hint')?.textContent ?? '')) return; handT = 0; } handT += D; const L = k.hand.reduce((s, [a, b]) => s + a + b, 0); let q = (handT - 1.2) % (2 * L + 3.4), on = false; if (handT > 1.2) for (const [a, b] of k.hand) { if (q >= 0 && q < a) on = true; q -= a + b; } if (on) I.held.add(K); else I.held.delete(K); };
  B.begin = f => { co = f(k, g); last = ''; };
  const words = s => s.split(/\s+/).filter(Boolean).length;
  const reader = () => { const box = document.querySelector('.talk p'), txt = box?.textContent ?? ''; if (g.ui.choosing) { const o = [...document.querySelectorAll('.opts button')].map(b => b.textContent.slice(1)), key = o.join(' '); /* the answers stand there as soon as the line does */ if (key !== last) { last = key; k.lines++; k.words += words(txt) + words(key); dwell = 1.2 + (words(txt) + words(key)) * 0.27; k.log('   ' + (document.querySelector('.talk h3')?.firstChild?.textContent ?? '') + ': ' + g.ui.saying); if (k.all) want = 'line' + String(k.lines).padStart(3, '0'); } if ((dwell -= D) < 0 && g.ui.done) { const i = picks?.length ? picks.shift() : 0; k.log(`   > ${o[i]}`); last = ''; g.ui.choice(i); } return; } if (!g.ui.done) { dwell = -1; return; } if (dwell === -1) { k.lines++; k.words += words(txt); dwell = 0.7 + Math.max(0, words(txt) * 0.29 - txt.length / 52); k.log('   ' + (document.querySelector('.talk h3')?.firstChild?.textContent ?? '') + ': ' + g.ui.saying); if (k.all) want = 'line' + String(k.lines).padStart(3, '0'); } if ((dwell -= D) <= 0 && dwell > -0.9) { B.tap('use'); dwell = -0.95; } };
  B.go2 = ms => { const t0 = performance.now(); let done = false; while (performance.now() - t0 < ms && !want && !done) { B.letGo(); const s = g.state; if (s === 'talk') reader(); else dwell = -1; k.press(); k.auto?.(); g.frame(D); for (const [i, [x, z, r]] of (k.shores ?? []).entries()) if (i !== k.shore && Math.hypot(g.pl.p.x - x, g.pl.p.z - z) < r) { if (k.shore !== undefined) k.crossed++; k.shore = i; } frames++; k.t[s === 'talk' ? 'read' : s === 'cine' ? 'scene' : waiting ? 'wait' : 'walk'] += D; done = !!co.next().done; if (k.every && s === 'cine' && !want && (k.filmT = (k.filmT ?? 0) - D) < 0) { k.filmT = k.every; want = 'scene' + String(k.scenes = (k.scenes ?? 0) + 1).padStart(3, '0'); } } const w = want; want = null; if (w) { B.draw(true); g.frame(0.001); B.draw(false); } return { done, pic: w, log: B.log.splice(0), warps: B.warps.length }; };
};

let failed = 0; const W = WALKS[tale]; if (PICS) mkdirSync(PICS, { recursive: true });
for (const name of which === 'all' ? ['thorough', 'hurried', 'contrary', 'week'] : which.split(',')) {
  const { b, p, errs } = await open(url, +(process.env.W ?? 960), +(process.env.H ?? 540)); await p.waitForFunction(() => window.__g, null, { timeout: 200000 }); await p.evaluate(() => { window.__hold = window.__fixed = true; }); await p.addScriptTag({ content: readFileSync(new URL('./bot-page.js', import.meta.url), 'utf8') });
  await p.evaluate(`(${PAGE})()`); await p.evaluate(({ S, at, hour }) => { const g = __g; localStorage.clear(); [...document.querySelectorAll('.title .menu button')].find(q => /New/.test(q.textContent)).click(); for (let i = 0; i < 20; i++) { g.skip = true; __step(10, 1 / 30, false); } Object.assign(g.s, { ...S.s }); g.s.fixed = __d.PAGES.filter(q => S.s.pages[q.id]).flatMap(q => q.lm); for (const q in S.s.pages) g.sv.revealDistrict(q); Object.assign(g.s.flags, S.f); g.save(); g.setAlly?.(S.s.ally); g.w.hour = hour; g.pl.place(at[0], g.w.ph.ground(at[0], at[1], 12, 1).y, at[1], 0); __step(30, 1 / 30, false); }, { S: { ...SAVES[start], f: { ...SAVES[start].f, ...W.f } }, at: W.at, hour: W.hour });
  await p.evaluate(`{ const k = __bot.k, g = __g; k.tale = '${tale}'; k.all = ${!!process.env.LINES}; k.every = ${+(process.env.FILM ?? 0)}; k.shores = ${JSON.stringify(W.shores ?? [])}; ${W.help ?? ''}; __bot.begin(${W[name]}); }`); console.log(`\n=== ${tale} / ${name}, ${start}`); const t0 = Date.now(); let r; do { r = await p.evaluate(() => __bot.go2(3000)); for (const l of r.log) if (!process.env.SHORT || !/^\d+:\d+ {4}[^>]/.test(l)) console.log('  ' + l); if (r.pic && PICS) await p.screenshot({ path: `${PICS}/${name}_${r.pic}.png` }); } while (!r.done && !errs.length && Date.now() - t0 < +(process.env.LIMIT ?? 600) * 1000);
  const q = await p.evaluate(() => { const k = __bot.k, m = v => +(v / 60).toFixed(1); return { min: m(k.t.read + k.t.walk + k.t.wait + k.t.scene), reading: m(k.t.read), going: m(k.t.walk), scenes: m(k.t.scene), waiting: k.waits, crossings: k.crossed, lines: k.lines, words: k.words, bad: k.bad, warps: __bot.warps, end: __g.s.flags['tale_' + k.tale], day: __g.s.day, at: __g.pl.p.toArray().map(v => +v.toFixed(1)), state: __g.state, notes: __g.tales.notes().at(-1)?.text }; });
  const good = r.done && !errs.length && !q.bad.length && !q.warps.length; if (!good) failed++; console.log(`${good ? 'ok  ' : 'FAIL'} ${tale} ${name} (${start}): ${q.min} min`, JSON.stringify(q), errs.slice(0, 2)); await b.close();
}
process.exit(failed ? 1 : 0);
