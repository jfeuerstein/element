import { HUT, MOUTH, NAMED, path, POSTS } from '../places/gullet';
import { AUNTS, B, basin, BELL, SIX, F4, FRAMES, GAP, HATCH, LOCK1, ONE, QUAY, YARD, type Frame } from '../places/plan';
import { FIVE, ROOM, SHUT } from '../places/breadwater';
import { SIGHT } from '../places/climb';
import { AHEAD, PARTS } from './course';
import { step, facing, G0 } from './bellway';

/** Where everything of the first chapter happens. This is the only place where that is written down: the talks do not know it, and whoever moves a post, a hut or a bench moves it here with it, because each spot is counted from the numbers the places are built from.
 * x, z, which way one looks, and the true height one stands at. */
export type Spot = [x: number, z: number, yaw: number, y: number];
const PI = Math.PI, H = PI / 2, F1 = FRAMES[0], F3 = FRAMES[2], F6 = FRAMES[5], F10 = FRAMES[9], Y10 = basin(10).level + QUAY, /** the landing of the bell house */ BELFRY = basin(6).level + QUAY + 26.2, Q1 = basin(1).level + QUAY, Q3 = basin(3).level + QUAY;
/** In a basin: x to the right as one looks up the river, z down it. `yaw` 0 looks down the river, a quarter turn looks to the right. */
const at = (f: Frame, x: number, z: number, y: number, yaw = 0): Spot => { const [X, Z] = f.out(x, z); return [X, Z, yaw + f.ry, y]; };
/** In the bell house, counted from the middle of the bell and from the landing (bellway.ts). */
export const bell = (x: number, y: number, z: number, yaw = 0): Spot => at(F6, x + BELL.x, z + BELL.z, y + BELFRY, yaw);
/** On the towpath, `s` metres up the river, `off` to the water. `yaw` 0 looks up the river. */
const tow = (s: number, off = 0, yaw = 0): Spot => { const q = path(s, off); return [q.x, q.z, q.ry + yaw, q.y]; };
/** On the stone of the Twelve Handles: x to the wall with the pages, z back along the row. */ const stone = (x: number, z: number, yaw = 0): Spot => { const [X, Z, ry] = SIX.stone, c = Math.cos(ry), s = Math.sin(ry); return at(F6, X + x * c + z * s, Z - x * s + z * c, SIX.quay, yaw + ry); };
const left = -B.W, L1 = LOCK1.x0;

/** Veck's way along the towpath, from the hut to where he waits: metres up the river. */
export const AHEAD_OF = { from: HUT.door - 3.8, to: HUT.door + 62 };
/** Where people stand. */
export const STAND = {
  // before the haul by the First Post, afterwards before the hut
  anka: tow(197.5, -0.3, PI), veck: tow(204.5, -1, PI), /** at the second rest: in front of your loop, on her way down the row */ ankaRest: tow(PARTS[2].from + AHEAD + 3.1, -0.3, PI), ankaHut: tow(HUT.door - 1.2, -0.5, PI), veckHut: tow(HUT.door - 3.8, -0.8, PI + 0.5), /** ahead on the way to the foot pool, further from the hut than one sees who comes and goes */ veckWay: tow(AHEAD_OF.to, -0.8, PI + 0.4),
  // the First, on top of its wall, between the keeper's door and the lock. Whoever waits lies below in the river; he has come up to shout
  kip: at(F1, L1 - 4.4, 71.8, Q1, H), ilo: at(F1, L1 - 12, 76.6, Q1, 0.3),
  // Breadwater
  sela: at(F4, -136.2, 33.4, ROOM, H), selaOut: at(F4, left - 13.8, 29.6, B.quay, H), ilo4: at(F4, left - 13.6, 13.6, B.quay, H), iloWet: at(F4, left - 3.2, 9, B.quay, -H), teel: at(F4, left - 12.4, 25.3, B.quay, H), step: at(F4, left - YARD.step[0] + 0.3, YARD.step[1] - 0.2, B.two + 0.37, H),
  // the Sixth: on the stair with his can, up by the rope, and asleep on the third step of the first flight
  gant: at(F6, -141.28, -57.3, 125.8, H), gantUp: bell(0.5, 0, -1.7, H * 0.6), gantSleep: bell(step(G0).x, step(G0).y - 0.2, step(G0).z - 0.45, facing(G0) + PI), imrae: at(F6, -26.4, -1.9, 124.8, H), /** before the Last Door, over her meadow: where else she is says play/hay.ts */ eda: at(FRAMES[11], -118.67, 56.67, 176.6, 1.45), /** in the morning, beside the page that is not finished: the sixth on the wall behind the Handles */ imraeWall: stone(2.3, -13.4, H),
} as const;

/** The gate of the First: the peg where the windle goes on, and where one stands to turn it. */
export const GATE = { peg: at(F1, L1 - 1.4, 70.4, Q1, H), stand: at(F1, L1 - 2.7, 70.9, Q1, H), /** right before the two square pegs, looking up the lock: the arrow up on the left, the arrow down on the right */ work: at(F1, L1 - 1.4, 72.2, Q1, PI), /** at the end of the wall, over those who wait */ wave: at(F1, L1 - 1.3, 77, Q1, 0) }, /** something at the lock, in the frame of the First: x to the right as one looks up the river, z down it */ inLock = (x: number, z: number, y: number): Spot => at(F1, x, z, y), LOCK = { top: Q1, mid: (LOCK1.x0 + LOCK1.x1) / 2, edge: L1 } as const;
/** Along the lock: in the river before the gate, in the chamber, out in the basin (z in the frame of the First). `lane`: a place in it. */
export const LANE = { wait: 89, in: 61, out: 30, gone: -30 }, lane = (z: number, y: number): Spot => at(F1, (LOCK1.x0 + LOCK1.x1) / 2, z, y);
/** From where the lock is seen while it is worked: over the shoulder of whoever turns the windle. And from the wall down to those who wait. */
export const EYE = { lock: [at(F1, L1 - 5.4, 76.6, Q1 + 3.1), at(F1, L1 + 9, 60, Q1 - 3.6)], chair: [at(F1, L1 + 3, 78, Q1 + 1.2), at(F1, -9.6, 101, 75.2)], sheets: [at(F1, L1 + 8, 78, Q1 + 1.2), at(F1, -4.4, 92, 75.2)], boat: [at(F1, L1 - 1, 80, Q1 + 0.6), lane(LANE.wait - 1, 74.6)] } as const;
/** Where one can sit until something happens. */
export const SEAT = { bench: at(F4, left - 14.6, 23.3, B.quay, H), /** at the end of the bench, by the way round to the yard */ late: at(F4, left - 14.6, 31.4, B.quay, H), yard: at(F4, left - YARD.step[0] + 1.3, YARD.step[1] - 2, B.two, H), /** on the bench before the keeper's house, over the river */ gate: at(F1, ONE.kip[0], 75.9, Q1, 0), hut: tow(HUT.door - 6.4, -0.8, -H), /** up by the bell, on the edge over the river, until it is a quarter to four */ belfry: bell(6.6, 0, 3.6, H) };
/** Where one stands after the haul: at the hut, before Anka. */
export const AFTER = tow(HUT.door - 3, 0.3, 0);

const POST = (i: number) => tow(POSTS[NAMED[i]], 0.15), BENCH: Spot = at(F4, left - HATCH.seat + 0.6, HATCH.z, B.quay, H), PAGE = at(F4, left - 14, HATCH.page + 0.4, B.quay, -H), GO: Spot = at(F4, left - YARD.d0 + 0.6, YARD.gate, B.two, -H);
/** Everything one looks at, by the name of its scene. What is not in here keeps the place that its scene says (`at`). */
export const LOOK: Record<string, Spot> = {
  post1: POST(0), post2: POST(1), post3: POST(2), post4: POST(3), post5: POST(4), mouth: tow(MOUTH, -1.4), /** at the head of the stairs that come up beside the lock */ plate: at(F1, L1 - 1.8, 78.4, Q1 - 0.35, PI), kip_log: at(F1, L1 - 5.2, 75.6, Q1, -H),
  gate_chair: at(F1, L1 - 0.8, 77.1, Q1), gate_sheets: at(F1, L1 - 3.6, 77.1, Q1), gate_boat: at(F1, L1 - 2.2, 76.8, Q1), gate_through: at(F1, L1 - 2.2, 70, Q1),
  /** a step behind your loop, at the first rest */ rest_one: tow(PARTS[1].from + AHEAD - 1.9, -0.7),
  noon: BENCH, shut: BENCH, asks: BENCH, eight: BENCH, down: PAGE, copied: PAGE, yard: GO, /** beside the step */ out: at(F4, left - YARD.step[0] + 1.3, YARD.step[1] + 0.2, B.two, -H), again: GO, nights: GO, harrit_no: GO, harrit_news: GO, harrit_home: GO, sold: GO, behind8: GO, behind5: GO, kind: GO, shared: GO,
  /** where the Watch has laid down the beam (places/breadwater.ts, `five`) */ beam_read: at(F4, FIVE.x - FIVE.half - 0.3, SHUT.z + 1.9, B.up, PI),
  /** the left one of the two hinges, on the stair to the Seventh: at the right one kneels Gant */ hinge: at(F6, -143.4, -57.2, 125.8), /** before his chair */ queue: at(F6, -23, 0.5, 124.8), queue2: at(F6, -23, 0.5, 124.8), /** in Milk Street, under one of the lofts on the side of the hill */ loft_after: at(FRAMES[8], -76.2, -6.4, basin(9).level + QUAY),
};
/** On her garden at the lower stair of the Eleventh; where that goes, play/green.ts takes her along. */
Object.assign(STAND, { miryel: at(FRAMES[10], -62.8, 45.46, 164.42, -0.35) });
/** What is seen in passing, and from how near; and where the things stand that are seen. */
export const PASS: Record<string, Spot> = { /** half way along the wall of the Second, over the First */ gorge_again: at(FRAMES[1], SIGHT[0], SIGHT[1], basin(2).level + QUAY), order_after: at(F1, L1 - 14, 74, Q1), chair_again: at(F3, -F3.b.wide / 2 - 2.5, 8, Q3), /** at the gate of the Stamper; beside the big bath; at the rope of the felt roof; before the nurses' hut */ mill_after: at(FRAMES[8], -75, 6.6, basin(9).level + QUAY), baths_after: at(FRAMES[7], -88, -2, basin(8).level + QUAY), baths_two: at(FRAMES[7], -80.4, -15, basin(8).level + QUAY), baths_veck: at(FRAMES[7], -80, -8, basin(8).level + QUAY), hut_towel: at(FRAMES[7], -81.3, -29.5, basin(8).level + QUAY) }, STANDS = { row: at(F1, L1 - 15.6, 71.2, Q1), third: at(F3, -F3.b.wide / 2 - 3.5, 8, Q3, H) };
/** The five granaries as one walks past them, and the three black rings. */
export const HATS: Spot[] = AUNTS.map(([, z]) => at(F4, B.W + 5, z, B.quay)), RINGS: Spot[] = GAP.z.map(z => at(F4, left - GAP.d, z, B.quay));
/** The places where one hears something before anybody speaks to one: how far up the river, or a spot. */
export const HEAR = { gorge_in: 62, gorge_near: 150, bench: [300, -1180, 0, 118] as Spot };
/** In Smallfry: on the street before its gate, and in the yard. */
/** What is left of the landing place: rings and a ladder, high in the side of the mole. */
Object.assign(PASS, { ring_high: at(FRAMES[11], -5.4, 60, 165) });
Object.assign(PASS, { ten_all: at(F10, -61.8, 34, Y10), ten_aunts: at(F10, -62, 17, Y10), ten_hay: at(F10, -62, 17, Y10), ten_now: at(F10, -62, 4, Y10) });
