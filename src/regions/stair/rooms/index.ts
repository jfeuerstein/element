// The houses of the city one can go into. The views of whoever sits (`seats`) are found by tools/world/seats.mjs. Each is built like those of the delta (src/game/houses.ts): a plan of the room, what the things in it do, who is in there. Their fronts are in `fronts.ts`, their words in story/rooms.ts.
import type { House } from '../../../game/houses';
import { KETTLE, PANS } from '../story/rooms';
import { HANG } from '../story/upper';
import { kettle, kettleActs } from './kettle';
import { pans, pansActs } from './pans';
import { KEEPER, KITCHEN, OFFICE, PANSHOP, PRINTS, SCHOOL } from './fronts';
import { keeper, keeperActs } from './keeper';
import { school, schoolActs } from './school';
import { office, officeActs } from './office';
import { HOSTS, PRINTER, PRINTS_AT, WEIGHER, WEIGHS } from './hosts';
import { print, printActs } from './print';

/* one stands before every shelf here. In the kitchen hundreds of small things hang on strings: there only what is larger than a fist is drawn finely */ const near = (plan: House['plan'], round: number): House['plan'] => (k, ...a) => { k.g.round = k.lit.round = round; return plan(k, ...a); };
const ALL: House[] = [
  { id: 'stair.kettle', at: KITCHEN.at, w: KITCHEN.w, h: KITCHEN.h, flat: true, tint: KITCHEN.tint, plan: kettle, act: kettleActs, seats: { seat: [[2.65, 1.2, 2.54], [1.31, 0.38, 0.99], 40], table: [[-2.71, 2, -3.67], [-2.08, 0.42, -2.5], 40] }, home: { label: 'Go in', host: { id: 'stair.nolla', name: 'Nolla', role: 'Cooks for whoever waits.', pitch: 0.94, look: HOSTS[0].look, pose: 'idle', hours: [5, 22.6] }, talk: KETTLE } },
  { id: 'stair.pans', at: PANSHOP.at, w: PANSHOP.w, h: PANSHOP.h, flat: true, tint: PANSHOP.tint, plan: pans, act: pansActs, seats: { seat: [[-0.06, 1.6, 1.1], [1.67, 0.35, 3], 40], bed: [[-1.01, 2, -2.21], [-0.37, 0.9, 0.27], 40] }, home: { label: 'Go in', host: { id: 'stair.osk', name: 'Osk', role: 'Makes kettles, from the inside.', pitch: 1.12, look: HOSTS[1].look, pose: 'idle', hours: [6.5, 21.4] }, talk: PANS } },
  { id: 'stair.office', at: OFFICE.at, w: OFFICE.w, h: OFFICE.h, flat: true, tint: OFFICE.tint, plan: office, act: officeActs, home: { label: 'Go in', host: WEIGHER, talk: WEIGHS } },
  { id: 'stair.print', at: PRINTS.at, w: PRINTS.w, h: PRINTS.h, flat: true, tint: PRINTS.tint, plan: print, act: printActs, home: { label: 'Go in', host: PRINTER, talk: PRINTS_AT, shut: HANG.shut } },
  /* nobody is at home in these two: she stands at her door, and they are out at the tubs */ { id: 'stair.keeper', at: KEEPER.at, w: KEEPER.w, h: KEEPER.h, flat: true, tint: KEEPER.tint, plan: keeper, act: keeperActs, seats: { seat: [[-0.75, 1.5, 1.3], [-1.75, 0.95, 3.4], 50], bed: [[-0.9, 1.9, -0.2], [-2.3, 0.5, -2.1], 48] }, home: { label: 'Go in' } },
  { id: 'stair.school', at: SCHOOL.at, w: SCHOOL.w, h: SCHOOL.h, flat: true, tint: SCHOOL.tint, plan: school, act: schoolActs, seats: { seat: [[-3.4, 1.6, 0.2], [-1.6, 0.6, 1.5], 46] }, home: { label: 'Go in' } },
];
export const HOUSES = ALL.map(h => ({ ...h, plan: near(h.plan, h.plan === kettle ? 0.4 : 1) }));
