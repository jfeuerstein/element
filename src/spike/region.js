/* The made-up region of the spike, as a region will be: a plain script that imports nothing and hands itself over. Only data here; the sheet is '6,4', north of the delta, and its river goes where docs/world/stair-country.md puts it, its road beside it but lower, since the slopes here are made up. */
atlas.region('spike', engine => ({
  id: 'spike',
  sheets: [{ id: '6,4', region: 'spike', ground: {
    seed: 11, base: 'hills', sites: [], lakes: [], stamps: [],
    rivers: [{ id: 'long', depth: 1.4, bank: 30, pts: [[92, -640, 57.66, 6.6], [97, -670, 57.9, 7.5], [100, -770, 59, 9], [120, -900, 61, 8], [240, -1050, 66, 8], [350, -1200, 71, 10], [424, -1360, 74, 16], [500, -1500, 84, 12], [560, -1700, 100, 9], [540, -1930, 118, 9]] }],
    roads: [{ id: 'north', w: 2.6, grade: 7, pts: [[52, -640, 63], [62, -700, 66], [68, -800, 68], [110, -960, 71], [180, -1090, 76], [225, -1200, 80], [226, -1330, 83], [250, -1450, 89], [320, -1600, 100], [392, -1700, 109], [410, -1800, 118], [400, -1930, 127]] }],
  } }],
  build() {}, people: [], pages: [], talk: {}, proofs: [], fires: {}, keys: null, air: null,
  size: engine.version,
}));
