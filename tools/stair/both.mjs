// The first and the second chapter of the great city in one go, from a new save, with keys: node tools/tale.mjs both suri|harrit middle 'http://127.0.0.1:5306/?stair' (env KEEP, PICS as in tools/tale.mjs; HANDS, LINE as in hour.mjs)
import chapter from './chapter.mjs'; import hour from './hour.mjs';
export default { ...hour, names: ['suri', 'harrit'], s: chapter.s, flags: chapter.flags, from: chapter.from,
  suri: function* (k) { yield* k.gorge(); yield* k.first(); yield* k.fourth(); k.log('      minutes so far ' + ((k.t.read + k.t.walk + k.t.wait + k.t.scene) / 60).toFixed(1) + ', loading ' + ((k.load ?? 0) / 60).toFixed(1)); yield* k.all6(['You have', 'Is it'], 'Shall I', 'Gant'); },
  harrit: function* (k) { yield* k.hgorge(); yield* k.hfirst(); yield* k.hfourth(); k.log('      minutes so far ' + ((k.t.read + k.t.walk + k.t.wait + k.t.scene) / 60).toFixed(1) + ', loading ' + ((k.load ?? 0) / 60).toFixed(1)); yield* k.all6(['Since', 'Does'], 'Not', '(Put'); } };
