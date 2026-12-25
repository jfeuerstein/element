/**
 * The whole world on paper: the one source for the big map, its distances and the build order.
 * Kilometres. +x east, +z south. The Lantern Delta, the part that is built, sits at 0, 0 and keeps its coordinates.
 * Every place, name and shape here is our own. `node tools/world/draw.mjs` draws it and checks it.
 */
export const SHEET = 1.28;                         // one sheet is the size of the delta today
export const COLS = 13, ROWS = 11;                 // sheets across and down; the delta is the middle one
export const HX = (COLS * SHEET) / 2, HZ = (ROWS * SHEET) / 2;

/** Mainland: a broken ring round the Middle Sea, open to the south. */
export const COAST = [
  [-5.6, 4.75], [-6.55, 3.75], [-7.15, 2.45], [-6.75, 1.0], [-7.3, -0.5], [-6.95, -1.9], [-7.35, -3.3], [-6.5, -4.35], [-5.3, -4.55], [-4.2, -5.3], [-2.9, -5.15],
  [-2.0, -4.6], [-1.0, -4.3], [0.3, -4.2], [1.5, -4.45], [2.4, -5.1], [3.6, -5.5], [5.0, -5.15], [6.35, -4.55], [7.0, -3.35], [7.4, -1.8], [7.1, -0.3], [7.5, 1.2], [7.05, 2.75], [6.3, 3.95], [5.5, 5.0], [4.45, 5.7],
  [3.75, 4.95], [3.95, 3.8], [4.55, 2.85], [4.2, 1.95], [3.3, 1.35], [2.3, 1.15], [1.35, 0.78], [0.62, 0.5], [0, 0.44], [-0.62, 0.48], [-1.45, 0.82], [-2.35, 0.72], [-3.15, 1.2], [-3.6, 2.05], [-3.25, 3.0], [-3.65, 4.0], [-4.55, 4.6],
];
/** Islands: x, z, half width, half depth, turn. */
export const ISLES = [
  [0.65, 3.05, 0.62, 0.44, 0.3], [2.32, 2.52, 0.2, 0.16, 0], [2.7, 2.78, 0.12, 0.09, 0.5], [2.05, 2.78, 0.09, 0.07, 0], [2.42, 3.12, 0.12, 0.08, 1], [1.9, 2.2, 0.07, 0.06, 0],
  [0.0, 5.5, 0.44, 0.28, 0.2], [-0.95, 5.75, 0.36, 0.24, -0.4], [0.95, 5.35, 0.34, 0.22, 0.5], [-1.65, 5.2, 0.34, 0.26, 0.9], [0.62, 6.1, 0.3, 0.18, 0], [1.78, 5.88, 0.1, 0.09, 0], [-0.35, 6.25, 0.22, 0.14, 0.3],
  [-1.9, 1.75, 0.1, 0.05, 0.6], [-1.55, 2.0, 0.09, 0.05, 0.6], [-1.2, 2.22, 0.08, 0.05, 0.6],
];
/** Mountains: a line, how high in metres, how wide in kilometres. */
export const RIDGES = [
  { h: 620, w: 0.55, pts: [[-4.3, -3.3], [-3.2, -3.0], [-2.1, -3.15], [-1.1, -2.95], [-0.1, -3.25], [0.35, -3.05]] },
  { h: 700, w: 0.55, pts: [[0.8, -3.3], [1.7, -3.05], [2.7, -3.35], [3.7, -3.1], [4.6, -3.45]] },
  { h: 330, w: 0.4, pts: [[3.45, -2.4], [3.85, -1.4], [3.95, -0.4], [4.2, 0.5], [4.7, 1.2]] },
  { h: 520, w: 0.42, pts: [[-6.0, -0.35], [-5.85, 0.6], [-5.6, 1.7], [-5.25, 2.5]] }, { h: 640, w: 0.4, pts: [[-5.3, 3.05], [-5.2, 3.2]] },
  { h: 150, w: 0.45, pts: [[1.3, -2.3], [1.75, -1.5], [1.6, -0.9]] }, { h: 140, w: 0.4, pts: [[-0.6, -2.2], [-0.55, -1.4], [-0.7, -0.8]] },
  { h: 210, w: 0.35, pts: [[5.0, 1.9], [5.1, 2.7], [5.5, 3.3]] }, { h: 210, w: 0.35, pts: [[6.0, 1.7], [6.25, 2.5], [6.0, 3.2]] },
  { h: 120, w: 0.2, pts: [[0.45, 3.0], [0.85, 3.15]] }, { h: 130, w: 0.16, pts: [[-0.15, 5.45], [0.15, 5.55]] }, { h: 110, w: 0.14, pts: [[-1.0, 5.75], [-0.85, 5.8]] }, { h: 140, w: 0.12, pts: [[0.85, 5.32], [1.05, 5.4]] }, { h: 160, w: 0.09, pts: [[1.78, 5.88], [1.8, 5.88]] }, { h: 90, w: 0.14, pts: [[-1.7, 5.2], [-1.55, 5.15]] },
];
/** kind: water, ice (the glacier) or lava; w in kilometres. */
export const RIVERS = [
  { id: 'The Long Water', kind: 'water', w: 0.02, pts: [[0.5, -3.02], [0.85, -2.65], [0.92, -2.4], [0.72, -1.95], [0.5, -1.55], [0.35, -1.2], [0.12, -0.9], [0.1, -0.65], [0.07, -0.45], [0.06, -0.15], [0.01, 0.05], [-0.03, 0.3], [-0.02, 0.6]] },
  { id: 'delta west', kind: 'water', w: 0.018, pts: [[0.01, 0.05], [-0.16, 0.17], [-0.32, 0.28], [-0.34, 0.58]] }, { id: 'delta east', kind: 'water', w: 0.018, pts: [[0.01, 0.05], [0.22, 0.14], [0.43, 0.25], [0.52, 0.6]] },
  { id: 'The Slow River', kind: 'ice', w: 0.13, pts: [[0.52, -3.15], [0.42, -3.45], [0.3, -3.8], [0.36, -4.3]] },
  { id: 'The Undecided', kind: 'water', w: 0.016, pts: [[-2.6, -2.75], [-2.75, -2.1], [-2.55, -1.5], [-2.75, -0.8], [-2.45, -0.2], [-2.3, 0.75]] },
  { id: 'The Kettle', kind: 'water', w: 0.014, pts: [[-5.7, 0.5], [-5.0, 0.75], [-4.3, 0.75], [-3.6, 1.0], [-3.1, 1.25]] },
  { id: 'The Brown Study', kind: 'water', w: 0.02, pts: [[3.6, -1.6], [3.0, -1.1], [2.7, -0.55], [3.0, -0.1], [2.75, 0.4], [2.45, 0.8], [2.4, 1.2]] },
  { id: 'Grass River', kind: 'water', w: 0.014, pts: [[-4.4, -3.1], [-4.8, -2.4], [-5.7, -2.0], [-6.3, -2.3], [-7.2, -2.4]] },
  { id: 'lava 1', kind: 'lava', w: 0.013, pts: [[-5.15, 3.1], [-4.6, 2.95], [-4.1, 2.8], [-3.7, 2.55], [-3.35, 2.5]] }, { id: 'lava 2', kind: 'lava', w: 0.012, pts: [[-4.1, 2.8], [-3.7, 2.8], [-3.2, 2.85]] },
  { id: 'lava 3', kind: 'lava', w: 0.013, pts: [[-4.6, 2.95], [-4.1, 3.1], [-3.65, 3.12], [-3.2, 3.12]] }, { id: 'lava 4', kind: 'lava', w: 0.012, pts: [[-4.1, 3.1], [-3.75, 3.4], [-3.35, 3.45]] },
];
export const LAKES = [[0.392, 0.014, 0.07], [3.02, 0.42, 0.15], [-5.95, 1.35, 0.05], [-6.1, 1.2, 0.035], [-4.45, -1.62, 0.04], [-4.32, -1.55, 0.03]];

export const STAGES = [
  { n: 1, name: 'A table big enough', short: 'Engine' }, { n: 2, name: 'The city on the river', short: 'Stair Country' }, { n: 3, name: 'North to the ice', short: 'Folds and Floe Coast' }, { n: 4, name: 'Out to sea', short: 'Middle Sea and isles' },
  { n: 5, name: 'West to the fire', short: 'Orchards, Kettle Hills, Cinder Coast' }, { n: 6, name: 'East to the blank', short: 'Wood, Blank, Hour Valley' }, { n: 7, name: 'The second edition', short: 'Open Grass and the ending' },
];
/** seeds: the points a region grows from; a, b: its two ground tones; people: who lives there. */
export const REGIONS = [
  { id: 'delta', name: 'The Lantern Delta', stage: 0, people: 'Everyone who stayed', at: [0, -0.06], seeds: [[0, 0], [0.4, 0.3], [-0.45, 0.3], [0, -0.45]], a: [156, 184, 120], b: [188, 196, 118], line: 'Eight pages, all built and playable today.', verb: 'Taking bearings', question: 'Finished: the page the whole story is about.' },
  { id: 'stair', name: 'The Stair Country', stage: 2, people: 'Clay Provinces', at: [0.9, -0.93], seeds: [[0.7, -1.9], [0, -1.3], [1.6, -1.4], [-0.6, -1.9], [1.3, -0.5], [0.4, -2.6]], a: [186, 178, 112], b: [204, 176, 126], line: 'The river comes down from the mountains in steps, and people have moved onto every step.', verb: 'Raising and lowering water to open the way', question: 'The top basin is dry. Does the page say so?' },
  { id: 'orchard', name: 'The Truce Orchards', stage: 5, people: 'Both sides of the war', at: [-2.05, -0.72], seeds: [[-2.4, -1.1], [-1.5, -0.2], [-3.2, -0.6], [-1.6, -1.9], [-3.0, -2.0], [-2.6, 0.4], [-1.2, 0.4]], a: [178, 180, 126], b: [206, 184, 146], line: 'Ninety years of front line, planted with fruit trees by the people who dug it.', verb: 'Finding a safe way through ground nobody has cleared', question: 'Where was the border? Two answers, both sworn to.' },
  { id: 'folds', name: 'The Folds', stage: 3, people: 'Rope folk and the Wind Houses', at: [-3.0, -3.75], seeds: [[-3.6, -3.1], [-2.2, -3.1], [-0.9, -3.05], [0.5, -3.3], [1.8, -3.1], [3.0, -3.3], [4.2, -3.2]], a: [172, 168, 160], b: [196, 188, 178], line: 'The mountains between the farms and the ice. Three ways go over them, somebody lives off each, and the old map shows none.', verb: 'Hook lines from pillar to pillar', question: 'Which pass do you print, and who does that ruin?' },
  { id: 'floe', name: 'The Floe Coast', stage: 3, people: 'Floe Towns', at: [3.3, -4.95], seeds: [[0.4, -4.4], [-1.2, -4.1], [2.4, -4.6], [4.8, -4.4], [-2.8, -4.6], [6.0, -4.0]], a: [214, 220, 220], b: [190, 206, 212], line: 'Snow country, and beyond it a city that is only there in winter.', verb: 'Reading ice before it opens', question: 'How do you print a city that moves?' },
  { id: 'grass', name: 'The Open Grass', stage: 7, people: 'Herd clans', at: [-5.35, -2.85], seeds: [[-5.4, -2.7], [-6.4, -1.4], [-4.4, -1.7], [-6.4, -3.6], [-4.8, -4.2]], a: [214, 190, 116], b: [196, 186, 112], line: 'Grass to the edge of sight, and nothing on it stays where you drew it.', verb: 'Riding with a moving herd', question: 'Can a page show a road that walks?' },
  { id: 'kettle', name: 'The Kettle Hills', stage: 5, people: 'Tea growers and old soldiers', at: [-6.0, 0.05], seeds: [[-5.8, 0.6], [-6.4, -0.3], [-4.6, 0.9], [-6.6, 2.2], [-4.2, 0.1]], a: [150, 176, 134], b: [178, 186, 136], line: 'Hot springs, tea terraces, and a seaside town where an army came to rest and never left.', verb: 'Riding steam', question: 'Do the deserters go on the page?' },
  { id: 'cinder', name: 'The Cinder Coast', stage: 5, people: 'The old Ember Crown', at: [-5.0, 4.05], seeds: [[-4.4, 2.9], [-5.4, 3.3], [-4.3, 4.1], [-4.6, 2.1], [-3.6, 2.4], [-5.8, 4.2]], a: [128, 112, 116], b: [150, 126, 120], line: 'A second delta, the twin of ours, where the seven rivers are lava.', verb: 'Skating the cooling crust', question: 'The maps that lost the war are kept here. Burn, print or return them?' },
  { id: 'sea', name: 'The Middle Sea', stage: 4, people: 'All four peoples at one table', at: [0.85, 1.75], seeds: [[0.65, 3.05], [2.3, 2.6], [-1.5, 2.0], [0.3, 1.8]], a: [190, 188, 138], b: [170, 186, 130], line: 'The water everyone shares. You sail it yourself, on the Patient Heron.', verb: 'Sailing, with the real wind', question: 'Whose names go on open water?' },
  { id: 'isles', name: 'The Quarrel Isles', stage: 4, people: 'Five schools of fighting', at: [-0.1, 5.02], seeds: [[0, 5.5], [-1.6, 5.2], [0.9, 5.4], [1.8, 5.9], [-0.9, 5.8]], a: [158, 186, 122], b: [186, 194, 128], line: 'Five islands, five ways to stand, and a hundred years of arguing about it.', verb: 'Bouts with a different rule on every island', question: 'Which island is first? The page needs an order.' },
  { id: 'wood', name: 'The Answering Wood', stage: 6, people: 'Listeners', at: [2.95, -1.62], seeds: [[2.4, -0.4], [3.1, 0.3], [2.6, -1.4], [1.9, 0.5], [3.3, -2.0]], a: [104, 142, 110], b: [126, 156, 112], line: 'Flooded forest where a sound can take a day to come back.', verb: 'Following yesterday’s sounds', question: 'The wood heard who broke the truce. Do you print it?' },
  { id: 'blank', name: 'The Blank', stage: 6, people: 'Salt sailors', at: [6.15, -1.32], seeds: [[5.6, -1.4], [6.4, -2.4], [6.4, -0.3], [4.9, -0.6], [5.0, -2.4], [5.5, 0.6]], a: [240, 232, 214], b: [230, 216, 194], line: 'A salt desert as white as the paper it is missing from.', verb: 'Sailing on land', question: 'What do you draw where there is nothing?' },
  { id: 'hour', name: 'The Hour Valley', stage: 6, people: 'Keepers of time', at: [5.85, 3.95], seeds: [[5.6, 2.6], [6.6, 1.4], [5.2, 3.5], [4.7, 4.8], [5.9, 3.8]], a: [212, 172, 122], b: [226, 190, 142], line: 'A valley cut into a sundial by people nobody remembers.', verb: 'Doors that open with the time of day', question: 'The first line ever drawn is crooked. Correct it?' },
];

/** kind: city, town, site, wind (a wind house) or wild. km: radius of ground made by hand. gate: it stands at the border, on that neighbour's ground, and may be close to its city. */
export const PLACES = [
  { id: 'halfway', r: 'delta', name: 'Halfway harbour', kind: 'town', x: -0.13, z: 0.32, km: 0.2, what: 'Where the story starts. Built.', model: '', stage: 0 },
  { id: 'windharp', r: 'delta', name: 'The Windharp', kind: 'wind', x: -0.396, z: -0.396, km: 0.1, what: 'The first of the six wind houses that still stand. Built.', model: '', stage: 0 },

  { id: 'twelvelock', r: 'stair', name: 'Twelvelock', kind: 'city', x: 0.7, z: -1.92, km: 0.62, what: 'The largest city in the world, built in the twelve basins of a river lock. Each basin is a district with its own water level, guilds and closing time. To move up in life you wait for the water to rise. Every map shows twelve full basins. The top one has been dry for eleven years, and the whole city politely looks the other way.', model: 'Lock gates, water lifts, quay houses in five heights, the Hour Bell, granary towers, barges' },
  { id: 'kilnback', r: 'stair', name: 'Kilnback', kind: 'town', x: -0.52, z: -1.62, km: 0.16, what: 'Potters living inside one long kiln that climbs a hill. The warmest beds in the provinces, and everything rings when you run on it.', model: 'Climbing kiln, chimneys, pot stacks' },
  { id: 'halfmountain', r: 'stair', name: 'Halfmountain', kind: 'site', x: 1.72, z: -1.5, km: 0.2, what: 'Half a mountain. The other half is Twelvelock. Stonehands train on the cut face, which is a kilometre of ledges to climb.', model: 'Quarry face, cranes, stone sledges' },
  { id: 'gullet', r: 'stair', name: 'The Gullet', kind: 'wild', x: 0.24, z: -1.05, km: 0.16, what: 'The gorge between the delta and the city. Teams haul barges upstream by rope, and there is always a place on the rope for one more.', model: 'Towpath, hauling posts, rope bridge' },

  { id: 'nobodys', r: 'orchard', name: 'Nobody’s Orchard', kind: 'site', x: -2.32, z: -1.2, km: 0.24, what: 'Four kilometres of trenches full of cherry trees. Veterans of both armies pick side by side and do not discuss it.', model: 'Trench walls, ladders, old trees, picking carts' },
  { id: 'twowalls', r: 'orchard', name: 'The Two Walls', kind: 'town', x: -3.05, z: -0.62, km: 0.2, what: 'Two fortress walls facing each other across a field. A town leans on the back of each. The children play in between.', model: 'Two wall kits, the field, the swing bridge' },
  { id: 'softiron', r: 'orchard', name: 'Softiron', kind: 'town', x: -1.55, z: -1.95, km: 0.14, what: 'A foundry that melts war engines into bells. Every village is owed one, and you carry some of them home.', model: 'Foundry hall, engine wrecks, bells' },
  { id: 'quietmile', r: 'orchard', name: 'The Quiet Mile', kind: 'wild', x: -2.05, z: 0.1, km: 0.2, what: 'The stretch nobody cleared. Old ember jars sleep under the grass. You cross it slowly, or in the air.', model: 'Ember jars, markers, sunken wagons' },

  { id: 'ropewalk', r: 'folds', name: 'Ropewalk', kind: 'town', x: -1.84, z: -3.09, km: 0.2, what: 'A town hung on ropes between three rock pillars. No two houses touch, and moving house means exactly that.', model: 'Hanging houses, net streets, rope lifts, three pillars' },
  { id: 'letterpass', r: 'folds', name: 'Letter Pass', kind: 'site', x: 0.62, z: -3.1, km: 0.1, what: 'The shortest of three ways north. Travellers leave letters on the lines here and the wind takes them. Sometimes it brings one back.', model: 'Letter lines, wayside hut' },
  { id: 'slowriver', r: 'folds', name: 'The Slow River', kind: 'wild', x: 0.36, z: -3.72, km: 0.24, what: 'A glacier, and the true source of the delta. A hundred years of lost things stand in the ice in the order they fell in.', model: 'Ice walls, frozen wagons, an old survey sledge' },
  { id: 'loft', r: 'folds', name: 'The Loft', kind: 'wind', x: -0.02, z: -3.16, km: 0.05, what: 'A wind house made of ribs and sails that turns to face the weather, so the way in is never where you left it.', model: 'Turning house, sail ribs, nail, nine doorsteps' },
  { id: 'lastlamp', r: 'folds', name: 'Last Lamp', kind: 'site', x: 3.95, z: -3.12, km: 0.07, what: 'The inn before the snow. It has one rule: whoever arrives last tells the story.', model: 'Inn, lamp mast' },
  { id: 'post', r: 'folds', name: 'The Post', gate: 'stair', kind: 'site', x: 0.741, z: -2.62, km: 0.05, what: 'A signpost whose arms were taken down in the war. Whoever wants to go over the mountains waits under it, some of them long enough to have learnt to walk.', model: 'Signpost trunk, camp, practice line' },

  { id: 'wintermeet', r: 'floe', name: 'Wintermeet', kind: 'city', x: 0.46, z: -5.12, km: 0.88, what: 'Forty towns on forty ice floes. In the long night they freeze together into one city, with streets along the seams. In spring the streets open and the city sails apart. Its houses are upturned hulls, sailcloth and snow brick, lit from inside under the northern lights.', model: 'Hull houses, seam bridges, snow-brick halls, floes in three sizes, sledges, sky lights' },
  { id: 'keel', r: 'floe', name: 'Keel', kind: 'town', x: -0.95, z: -4.12, km: 0.12, what: 'A shipwright village that launches one boat a year and lives under the ones that failed.', model: 'Slipway, ribs of a ship, hull roofs' },
  { id: 'breathing', r: 'floe', name: 'The Breathing Hole', kind: 'wild', x: 1.92, z: -5.68, km: 0.12, what: 'A pool that never freezes. Everything in the northern sea comes up here to breathe, and they take turns.', model: 'Ice pool, heron seals, one very large back' },
  { id: 'hush', r: 'floe', name: 'The Hush', kind: 'wild', x: 4.9, z: -4.35, km: 0.24, what: 'Birch forest under deep snow that swallows every sound. You track by eye, and so does whatever is tracking you.', model: 'Snow birches, tracks, a hidden cabin' },

  { id: 'kiteyard', r: 'grass', name: 'The Kiteyard', kind: 'wind', x: -5.75, z: -3.52, km: 0.18, what: 'Forty kites the size of barns, tied to the plain. The wind people lived up there. You climb the ropes.', model: 'Barn kites, tethers, kite rooms' },
  { id: 'tortoisefair', r: 'grass', name: 'The Tortoise Fair', kind: 'town', x: -5.2, z: -2.25, km: 0.14, what: 'A market built on the backs of nine moss tortoises. It is somewhere else every morning.', model: 'Saddle stalls, rope stairs, nine tortoises' },
  { id: 'sevenwells', r: 'grass', name: 'The Seven Wells', kind: 'site', x: -4.38, z: -1.6, km: 0.1, what: 'Water where three clans meet. Bouts decide who drinks first, and the loser cooks.', model: 'Well houses, bout ring, tents' },
  { id: 'herdroad', r: 'grass', name: 'The Herd Road', kind: 'wild', x: -6.3, z: -1.4, km: 0.2, what: 'Twice a year everything with hooves goes past. Ride with it and you cross the country in one evening.', model: 'The herd, dust, standing stones' },

  { id: 'steepwater', r: 'kettle', name: 'Steepwater', kind: 'town', x: -5.45, z: 0.62, km: 0.18, what: 'Tea terraces watered by hot springs. The whole hill steams at dawn, and the strongest tea is made at the top.', model: 'Terraces, bath houses, drying lofts' },
  { id: 'glassroad', r: 'kettle', name: 'The Glass Road', kind: 'site', x: -4.62, z: 1.22, km: 0.12, what: 'One night of the war melted this road. It sings when it rains, and nobody has the heart to replace it.', model: 'Glass road, melted carts' },
  { id: 'oldboiler', r: 'kettle', name: 'Old Boiler', kind: 'wild', x: -6.05, z: 1.28, km: 0.14, what: 'Geysers that go off by the clock. Learn the order and they will carry you up the whole mountain.', model: 'Geysers, coloured pools' },
  { id: 'furlough', r: 'kettle', name: 'Furlough', kind: 'town', x: -6.72, z: 2.3, km: 0.2, what: 'A beach town where the Crown sent tired soldiers for a week. That was nine years ago. The army still pays for the ices.', model: 'Beach huts, pier, bandstand, changing tents' },

  { id: 'hearthmouth', r: 'cinder', name: 'Hearthmouth', kind: 'city', x: -3.78, z: 2.95, km: 0.56, what: 'Seven rivers of lava reach the sea here, and the city stands on the black ground between them. Lifts, organs, laundries and baths all run on steam. The empire it was built for is gone, and the city is enjoying itself.', model: 'Lava canals, steam towers, black-stone houses, glass roofs, the Great Organ, iron bridges' },
  { id: 'emptychair', r: 'cinder', name: 'The Empty Chair', kind: 'site', x: -4.72, z: 2.42, km: 0.14, what: 'The old palace, now a public bath and a court of law. The chair is still there. People leave their hats on it.', model: 'Palace hall, baths, the chair' },
  { id: 'redrice', r: 'cinder', name: 'Red Rice', kind: 'town', x: -3.92, z: 3.95, km: 0.15, what: 'Black fields, red rice, and the best cooks in the world, who are not speaking to each other.', model: 'Black terraces, rice barns' },
  { id: 'chimney', r: 'cinder', name: 'The Chimney House', kind: 'wind', x: -5.3, z: 3.12, km: 0.1, what: 'A wind house inside the throat of a sleeping volcano. The way up is the warm air. The way down is confidence.', model: 'Crater, wall galleries, warm column' },

  { id: 'fourtables', r: 'sea', name: 'Fourtables', kind: 'city', x: 0.65, z: 3.05, km: 0.45, what: 'The new city, two years old and still wet. Each people built one quarter and all of them argue over the square in the middle. Meridian House stands here, with every page ever drawn.', model: 'Four quarter kits, the Council Table, Meridian House, unfinished bridges, scaffolds' },
  { id: 'skerries', r: 'sea', name: 'The Lamp Skerries', kind: 'site', x: 2.3, z: 2.55, km: 0.2, what: 'Seven small lights kept by seven sisters who signal gossip across the water at night. You learn to read it.', model: 'Seven lamp houses, landing steps' },
  { id: 'drownedmile', r: 'sea', name: 'The Drowned Mile', kind: 'wild', x: -1.55, z: 1.98, km: 0.2, what: 'A stone road under the sea with the arches still standing. At low tide you walk it. At high tide you dive for what fell off.', model: 'Arches, sunken carts, sea grass' },

  { id: 'palm', r: 'isles', name: 'Palm', kind: 'town', x: 0.02, z: 5.48, km: 0.16, what: 'The biggest of the five fighting islands. Its school teaches only how to be pushed, and nobody has moved them yet.', model: 'School hall, bout decks, stepped harbour' },
  { id: 'raftring', r: 'isles', name: 'The Raft Ring', kind: 'site', x: 0.3, z: 5.86, km: 0.08, what: 'Once a year the five islands tie their boats together and settle everything. The floor moves. That is the point.', model: 'Boat ring, banners, stands' },
  { id: 'wreckers', r: 'isles', name: 'Kindly Wreckers', kind: 'town', x: -1.62, z: 5.2, km: 0.12, what: 'Their grandparents lured ships onto the rocks. They run the best rescue boats on the sea now, and never mention why.', model: 'Lookouts, rescue boats, houses of ship timber' },
  { id: 'gullstable', r: 'isles', name: 'The Gull’s Table', kind: 'wind', x: 1.78, z: 5.88, km: 0.07, what: 'A wind house on a sea stack with no stair, no rope and no landing. Guests were expected to arrive properly.', model: 'Sea stack, round hall, nests' },

  { id: 'lateecho', r: 'wood', name: 'Late Echo', kind: 'town', x: 2.42, z: -0.42, km: 0.14, what: 'A village on stilts where words come back a day late. The court meets here, because nobody can take anything back.', model: 'Stilt houses, listening horns, the court platform' },
  { id: 'still', r: 'wood', name: 'The Still', kind: 'wild', x: 3.02, z: 0.42, km: 0.18, what: 'Black water so calm that the forest under it looks more real than the one above. One of the trees below is not there above.', model: 'Mirror lake, root arches' },
  { id: 'mothgate', r: 'wood', name: 'Mothgate', kind: 'site', x: 1.9, z: 0.5, km: 0.1, what: 'Where the moth deer gather in the dark. Put your lamp out and they light the path.', model: 'Lantern trees, moth deer herd' },

  { id: 'errors', r: 'blank', name: 'The House of Errors', kind: 'site', x: 5.95, z: -1.92, km: 0.22, what: 'Every wrong map ever made was sent here, where there is nothing nearby to get wrong. A maze of map cabinets with no roof, because it never rains. One of the errors was right.', model: 'Map cabinets in walls and towers, ladders on rails, sorting wheels, shade sails' },
  { id: 'downwind', r: 'blank', name: 'Downwind', kind: 'town', x: 4.98, z: -1.12, km: 0.15, what: 'A harbour with no water. Sail sledges leave with the morning wind and come back when it changes its mind.', model: 'Salt pier, sail sledges, wind towers' },
  { id: 'lowwhistle', r: 'blank', name: 'The Low Whistle', kind: 'wind', x: 6.25, z: -0.42, km: 0.1, what: 'A wind house at the bottom of a hole ninety metres deep. The desert breathes through it, one long note in and one out.', model: 'Sinkhole, spiral galleries, wind doors' },
  { id: 'isnt', r: 'blank', name: 'The Town That Isn’t', kind: 'town', x: 6.62, z: -2.72, km: 0.12, what: 'You see it from everywhere and reach it from nowhere. Two bearings, taken properly, put it somewhere else entirely.', model: 'Mirage town, the real one, a very smug well' },

  { id: 'noonstone', r: 'hour', name: 'The Noon Stone', kind: 'site', x: 5.6, z: 2.58, km: 0.3, what: 'A blade of rock two hundred metres high. Its shadow crosses the valley floor like a hand, and what it touches opens.', model: 'The blade, hour gates, shadow stairs' },
  { id: 'quarterpast', r: 'hour', name: 'Quarter Past', kind: 'town', x: 5.18, z: 3.5, km: 0.14, what: 'A town that lives in the moving shade. Shops open when the shadow arrives, and lunch is eleven minutes long.', model: 'Shade streets, folding stalls' },
  { id: 'firstline', r: 'hour', name: 'The First Line', kind: 'site', x: 6.62, z: 1.42, km: 0.08, what: 'A strip of brass in the rock: the first line Meridian House ever drew. Everything else was measured from it. It is a little crooked.', model: 'Brass line, first survey hut' },
  { id: 'lastinn', r: 'hour', name: 'The Margin Inn', kind: 'site', x: 4.62, z: 5.3, km: 0.08, what: 'The last bed before the edge of the paper. The windows on the south side are painted over, politely.', model: 'Inn, painted windows, the edge itself' },
];

/** Ways between places. mode: road, trail, sea, salt, ice, or tide (a road that is only there at low water). Points between are optional. The saddle at 2.152, -3.098, between the Post and Last Lamp, is called the Chairs. */
export const WAYS = [
  ['halfway', 'gullet', 'road', [-0.05, -0.1], [-0.02, -0.26], [0.12, -0.7]], ['gullet', 'twelvelock', 'road', [0.38, -1.4]], ['twelvelock', 'kilnback', 'road', [0.1, -1.75]], ['twelvelock', 'halfmountain', 'road', [1.2, -1.75]], ['twelvelock', 'post', 'road', [0.82, -2.5]], ['post', 'letterpass', 'road', [0.72, -2.85]],
  ['halfway', 'windharp', 'trail'], ['halfway', 'mothgate', 'road', [0.3, 0.05], [0.9, 0.1], [1.4, 0.4]], ['halfway', 'quietmile', 'trail', [-0.6, 0.2], [-1.3, 0.2]],
  ['kilnback', 'softiron', 'road', [-1.0, -1.7]], ['softiron', 'nobodys', 'road', [-1.9, -1.55]], ['nobodys', 'twowalls', 'road', [-2.75, -0.95]], ['quietmile', 'nobodys', 'trail', [-2.1, -0.5]], ['softiron', 'ropewalk', 'trail', [-1.4, -2.4]],
  ['post', 'ropewalk', 'trail', [0.34, -2.67], [-0.64, -2.85], [-1.44, -2.91]], ['ropewalk', 'keel', 'trail'], ['letterpass', 'slowriver', 'trail'], ['slowriver', 'wintermeet', 'ice', [0.36, -4.3]], ['slowriver', 'keel', 'trail', [-0.3, -4.05]], ['keel', 'wintermeet', 'ice', [-0.4, -4.8]], ['wintermeet', 'breathing', 'ice', [1.3, -5.3]], ['letterpass', 'loft', 'trail'], ['loft', 'ropewalk', 'trail'], ['post', 'lastlamp', 'trail', [2.152, -3.098]], ['lastlamp', 'hush', 'trail', [4.4, -3.9]], ['breathing', 'hush', 'ice', [2.7, -5.0], [3.8, -4.7]],
  ['twowalls', 'sevenwells', 'road', [-3.7, -1.1]], ['sevenwells', 'tortoisefair', 'trail'], ['tortoisefair', 'kiteyard', 'trail', [-5.5, -2.9]], ['tortoisefair', 'herdroad', 'trail', [-5.8, -1.75]], ['herdroad', 'steepwater', 'trail', [-6.45, -0.4], [-6.2, 0.35]],
  ['twowalls', 'glassroad', 'road', [-3.5, 0.2], [-4.1, 0.95]], ['glassroad', 'steepwater', 'road', [-5.0, 1.0]], ['steepwater', 'oldboiler', 'trail'], ['oldboiler', 'furlough', 'road', [-6.5, 1.9]], ['glassroad', 'emptychair', 'road', [-4.6, 1.95]], ['emptychair', 'hearthmouth', 'road', [-4.25, 2.65]], ['hearthmouth', 'redrice', 'road', [-3.95, 3.5]], ['emptychair', 'chimney', 'trail', [-5.0, 2.8]], ['furlough', 'redrice', 'road', [-6.35, 3.4], [-5.5, 4.05], [-4.7, 4.15]],
  ['mothgate', 'lateecho', 'trail', [2.1, 0.0]], ['mothgate', 'still', 'trail', [2.45, 0.6]], ['lateecho', 'still', 'trail', [2.85, 0.0]], ['halfmountain', 'lateecho', 'trail', [2.0, -1.0]], ['lateecho', 'downwind', 'road', [3.1, -0.85], [3.8, -0.95], [4.4, -1.15]], ['lastlamp', 'downwind', 'trail', [4.5, -2.6], [4.7, -1.8]],
  ['downwind', 'errors', 'salt', [5.5, -1.5]], ['errors', 'isnt', 'salt', [6.3, -2.35]], ['downwind', 'lowwhistle', 'salt', [5.6, -0.75]], ['lowwhistle', 'firstline', 'trail', [6.55, 0.5]], ['firstline', 'noonstone', 'road', [6.15, 1.35], [5.6, 1.6]], ['still', 'noonstone', 'trail', [3.7, 0.95], [4.55, 1.75], [5.45, 1.75]], ['noonstone', 'quarterpast', 'road', [5.6, 3.1]], ['quarterpast', 'lastinn', 'road', [4.8, 4.3]],
  ['halfway', 'fourtables', 'sea', [-0.03, 0.75], [0.2, 1.9]], ['fourtables', 'skerries', 'sea', [1.6, 2.85]], ['skerries', 'mothgate', 'sea', [2.0, 1.6], [1.75, 0.95]], ['fourtables', 'palm', 'sea', [0.35, 4.2]], ['fourtables', 'drownedmile', 'sea', [-0.4, 2.6]], ['drownedmile', 'hearthmouth', 'sea', [-2.4, 2.6], [-3.05, 2.95]], ['palm', 'raftring', 'sea'], ['palm', 'wreckers', 'sea', [-0.75, 5.35]], ['raftring', 'gullstable', 'sea', [1.1, 5.85]], ['wreckers', 'redrice', 'sea', [-2.6, 4.7], [-3.35, 4.1]], ['gullstable', 'lastinn', 'sea', [3.0, 5.7], [4.0, 5.55]],
  ['quietmile', 'drownedmile', 'tide', [-1.9, 0.8], [-1.85, 1.5]],
];
/** Metres a second. The first four are measured in the game today, the rest are proposals. */
export const PACE = { run: 6.4, sprint: 9.6, ride: 13.5, glide: 12.5, ship: 20, sledge: 24, iceskate: 13 };
