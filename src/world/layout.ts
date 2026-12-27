import type { V2 } from '../core/math';
/** The Lantern Delta. +x east, +z south. All numbers in metres. */
export const HALF = 640;
/** Whether somebody stands outside the delta, and how far off its houses and plants are still drawn from there: behind that they are specks in the haze, and cost as much as a street in front of one's eyes. Inside the delta nothing is left out. */
export const outside = (x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) - HALF; export const BEHIND = 1400;
/** Metres between two points of the ground, and how many points there are along one side of the delta. */
export const CELL = 2, N = (HALF * 2) / CELL + 1;

export interface Site { id: string; x: number; z: number; r: number; h: number; f: number }
/** Flattened pads: r = flat radius, f = falloff width. */
export const SITES: Site[] = [
  { id: 'harbour', x: -130, z: 316, r: 46, h: 2.6, f: 34 },
  { id: 'harbourHill', x: -182, z: 262, r: 10, h: 17, f: 40 },
  { id: 'ferryWest', x: 84, z: 292, r: 13, h: 2.4, f: 16 },
  { id: 'ferryEast', x: 262, z: 262, r: 20, h: 2.6, f: 26 },
  { id: 'stub', x: 150, z: 548, r: 12, h: 5.5, f: 22 },
  { id: 'magpie', x: -440, z: 404, r: 60, h: 1.5, f: 40 },
  { id: 'mound', x: -520, z: 292, r: 7, h: 24, f: 52 }, { id: 'ring', x: -517.5, z: 308, r: 11.5, h: 23.2, f: 8 },
  { id: 'ternVillage', x: -318, z: 96, r: 30, h: 27, f: 26 },
  { id: 'shrine', x: -351, z: 56, r: 10, h: 60, f: 15 },
  { id: 'claims', x: -230, z: 124, r: 15, h: 11, f: 24 },
  { id: 'tollgate', x: -14, z: -262, r: 26, h: 40, f: 22 },
  { id: 'tollSouth', x: -20, z: -168, r: 16, h: 14.5, f: 22 },
  { id: 'tunnelS', x: -92, z: -248, r: 8, h: 26, f: 14 },
  { id: 'tunnelN', x: -92, z: -346, r: 8, h: 30, f: 16 },
  { id: 'mirrorCamp', x: 312, z: 56, r: 13, h: 18.6, f: 20 },
  { id: 'listener', x: 474, z: 92, r: 9, h: 26, f: 26 },
  { id: 'fold', x: 420, z: -410, r: 52, h: 34, f: 26 },
  { id: 'needle', x: 300, z: -300, r: 11, h: 48, f: 30 },
  { id: 'harpBase', x: -300, z: -318, r: 15, h: 30, f: 22 },
];

/** The trampled ring where the sergeant takes on all comers. */
export const RING = { x: -517.5, z: 308 };

/** Rivers: x, z, water level, half width. Level below 0.2 means tidal sea level. */
export const RIVERS: { id: string; pts: number[][]; depth: number }[] = [
  { id: 'upper', depth: 2.6, pts: [[96, -650, 58, 9], [66, -590, 57, 9], [92, -530, 56.5, 8], [72, -492, 56, 8], [68, -470, 34, 10], [84, -424, 32, 12], [58, -370, 29, 10], [44, -300, 25, 8], [38, -232, 17, 9], [66, -180, 11, 12], [48, -110, 5.5, 13], [4, -54, 2.4, 14], [22, 0, 1, 17], [12, 50, 0.2, 20]] },
  { id: 'west', depth: 3.2, pts: [[12, 50, 0, 20], [-50, 96, 0, 18], [-92, 156, 0, 16], [-160, 170, 0, 15], [-226, 196, 0, 17], [-262, 252, 0, 18], [-322, 280, 0, 20], [-346, 344, 0, 26], [-338, 430, 0, 38], [-330, 560, 0, 64]] },
  { id: 'middle', depth: 4.4, pts: [[12, 50, 0, 20], [36, 120, 0, 20], [8, 184, 0, 22], [-36, 240, 0, 26], [-40, 310, 0, 32], [-16, 380, 0, 42], [-26, 470, 0, 58], [-20, 600, 0, 84]] },
  { id: 'east', depth: 2.6, pts: [[12, 50, 0, 20], [86, 84, 0, 14], [150, 140, 0, 13], [224, 142, 0, 13], [290, 188, 0, 14], [372, 190, 0, 15], [430, 252, 0, 20], [482, 316, 0, 26], [500, 410, 0, 38], [540, 560, 0, 66]] },
  // Tidal creeks: shallow threads that empty at low water
  { id: 'creekA', depth: 1.1, pts: [[-92, 156, 0, 4], [-150, 224, 0, 4], [-212, 250, 0, 3.4], [-262, 252, 0, 4]] },
  { id: 'creekB', depth: 1.0, pts: [[36, 120, 0, 4], [92, 176, 0, 4.5], [140, 214, 0, 5], [176, 268, 0, 7], [190, 330, 0, 9]] },
  { id: 'creekC', depth: 1.2, pts: [[-346, 344, 0, 5], [-392, 324, 0, 4], [-470, 352, 0, 4], [-548, 356, 0, 5], [-590, 430, 0, 9]] },
  { id: 'creekD', depth: 1.0, pts: [[430, 252, 0, 5], [408, 312, 0, 4], [430, 372, 0, 6], [408, 450, 0, 10]] },
];
/** Roads: painted and gently graded. Optional third number fixes the height. */
export const ROADS: { id: string; w: number; pts: number[][]; fixed?: boolean }[] = [
  { id: 'harbour-hill', w: 2.2, pts: [[-128, 296], [-142, 276], [-166, 282], [-186, 278], [-184, 264]] },
  { id: 'harbour-tern', w: 2.6, pts: [[-150, 306], [-200, 310], [-222, 282], [-206, 232], [-200, 186], [-206, 142], [-232, 126], [-262, 110], [-300, 104]] },
  { id: 'harbour-north', w: 2.8, pts: [[-116, 290], [-104, 236], [-116, 196], [-128, 150], [-110, 90], [-66, 40], [-48, -30], [-30, -90], [-22, -160]] },
  { id: 'town-west', w: 1.5, pts: [[-144, 324], [-158, 330], [-163, 337], [-158, 345], [-146, 347]] },
  { id: 'town-south', w: 1.5, pts: [[-131, 334], [-132, 346], [-120, 347], [-104, 346], [-94, 339]] },
  { id: 'town-east', w: 1.5, pts: [[-116, 312], [-108, 318], [-98, 322], [-95, 331], [-94, 339]] },
  { id: 'toll', w: 2.6, pts: [[-22, -160], [-46, -186], [-60, -214], [-44, -238], [-20, -250]] },
  { id: 'toll-tunnel', w: 1.9, pts: [[-70, -190], [-88, -212], [-92, -242]] },
  { id: 'tunnel-north', w: 1.6, pts: [[-92, -350], [-60, -392], [-6, -430], [40, -462]] },
  { id: 'toll-harp', w: 2.2, pts: [[-46, -186], [-110, -196], [-180, -226], [-240, -276], [-290, -312]] },
  { id: 'tern-harp', w: 2.2, pts: [[-316, 78], [-330, 20], [-300, -60], [-262, -140], [-250, -220], [-280, -300]] },
  { id: 'magpie-road', w: 2.4, pts: [[-300, 116], [-370, 150], [-420, 220], [-436, 300], [-432, 350]] },
  { id: 'mound', w: 1.8, pts: [[-436, 300], [-480, 306], [-514, 294]] },
  { id: 'toll-mirror', w: 2.2, pts: [[92, -184], [130, -150], [178, -96], [252, -40], [304, 44]] },
  { id: 'mirror-ferry', w: 2.2, pts: [[306, 66], [270, 108], [256, 150], [262, 196], [262, 250]] },
  { id: 'mirror-listener', w: 1.8, pts: [[318, 66], [356, 104], [410, 118], [468, 98]] },
  { id: 'mirror-needle', w: 1.8, pts: [[300, 40], [304, -40], [282, -130], [276, -220], [296, -292]] },
];
/** Climbing paths with explicit heights (x, z, y). */
export const RAMPS: { id: string; w: number; pts: number[][] }[] = [
  { id: 'fold-slot', w: 3.2, pts: [[322, -326, 38], [340, -346, 34], [356, -352, 33], [368, -370, 33.5], [384, -376, 34], [402, -392, 34]] },
  { id: 'harp-stair', w: 3.4, pts: [] },
  { id: 'bridge-west', w: 5.4, pts: [[-14, -249, 39.6], [-4, -247, 38.9], [5, -246, 38.2], [13, -246, 38]] },
  { id: 'bridge-east', w: 5.4, pts: [[80, -246, 38], [90, -246, 38.1], [100, -247, 38.6], [108, -250, 39]] },
];
/** The salt pans on the Long Flats: middle, dry or still wet, and how many quarters round. They stand on the firm sand over the tide line; nothing grows on them. */
export const PANS: number[][] = [[262.4, 281.4, 0, 0], [268.8, 281.4, 1, 1], [275.2, 281.4, 0, 2], [262.4, 287.8, 1, 3], [268.8, 287.8, 0, 1], [275.2, 287.8, 0, 0]];
export const onPans = (x: number, z: number) => PANS.some(p => Math.abs(x - p[0]) < 4.4 && Math.abs(z - p[1]) < 4.4);
export const HARP = { x: -396, z: -396, top: 142, base: 34, r0: 20, r1: 88, turns: 2.25 };
{
  const H = HARP, n = 46, p: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = Math.PI * 0.28 + t * H.turns * Math.PI * 2, r = H.r1 - 4 + (H.r0 - 6 - H.r1 + 4) * t;
    p.push([H.x + Math.cos(a) * r, H.z + Math.sin(a) * r, H.base + (H.top - H.base) * t]);
  }
  p.unshift([-306, -322, 30.5], [-322, -334, 32]);
  RAMPS[1].pts = p;
}
export const LAKES = [{ id: 'mirror', x: 392, z: 14, r: 66, level: 16, depth: 9 }];
export const FLATS = { x: 236, z: 392, rx: 190, rz: 128 };
export const FOLD = { x: 420, z: -410 };
export const TERN = { x: -372, z: 44 };
/** How high one terrace of that hill stands above the next, metres. */
export const TERRACE = 5.1;

export interface District { id: string; x: number; z: number }
export const DISTRICTS: District[] = [
  { id: 'harbour', x: -130, z: 330 }, { id: 'flats', x: 230, z: 380 }, { id: 'magpie', x: -450, z: 360 },
  { id: 'terns', x: -330, z: 70 }, { id: 'tollgate', x: 10, z: -240 }, { id: 'mirror', x: 390, z: 20 },
  { id: 'fold', x: 400, z: -400 }, { id: 'windharp', x: -390, z: -390 },
];
export const districtAt = (x: number, z: number) => {
  let b = DISTRICTS[0], bd = 1e9;
  for (const d of DISTRICTS) { const q = (d.x - x) ** 2 + (d.z - z) ** 2; if (q < bd) { bd = q; b = d; } }
  return b.id;
};
export const roadPts = (id: string): V2[] => (ROADS.find(r => r.id === id)!.pts as V2[]);
