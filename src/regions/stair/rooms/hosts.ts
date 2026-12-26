// Who is at home in the houses one can go into: people of the crowd, with heads and clothes out of the same table.
import type { Talk } from '../../../data/story';
import { face, faces, fem, mill, type Person, wearing } from '../places/folk';
import { spawns } from '../play/cast';
import { IDLE } from '../story';
import type { SC } from '../story/base';
export const HOSTS: Person[] = wearing([
  { id: 'st.nolla', does: 'stand', x: 0, y: 0, z: 0, yaw: 0, look: { ...mill(1, 2, { ...fem, stout: 1.16, skin: 0xa8704a, hair: 0x3a2622 }), seed: 1 } } as Person,
  { id: 'st.osk', does: 'low', x: 0, y: 0, z: 0, yaw: 0, look: { ...face({ ...fem, hairStyle: 'bob', scale: 0.98, stout: 1.1, skin: 0xc98d62, hair: 0x8a4a2c }), seed: 1 } } as Person,
]);
/** She who prints has a stand-in here until somebody makes her (tools/blender/cast): what she says is hers already. */
export const PRINTER: Person = wearing([{ id: 'st.nesu', does: 'stand', x: 0, y: 0, z: 0, yaw: 0, look: { ...faces(700)({ ...fem, scale: 0.98 }), dress: { id: 's_vat', on: [0, 0], over: 0x35608c, shawl: 0xf0dca8, layer: 0 } } } as Person])[0];
export const PRINTS_AT: Talk = function* (c0) { const c = c0 as SC, L = IDLE.nesu(c), i = Number(c.f.nesu_in ?? 0); c.f.nesu_in = i + 1; for (const l of [L[i % L.length]].flat()) yield l; };
/** Im Rae is at the Handles by day. In the evening he sits at his desk, and it is the same man: whatever body and clothes the play gives him (play/cast.ts), he has them here. */
export const WEIGHER = { id: 'stair.imrae.in', name: 'Im Rae', role: 'Weighmaster', pitch: 0.72, get look() { return spawns().find(p => p.id === 'stair.imrae')!.who!.look; }, pose: 'sit' as const, hours: [19.5, 24] as [number, number] };
/** What he says here is what he says by the Handles when there is nothing to be settled, one thing after the other. */
export const WEIGHS: Talk = function* (c0) { const c = c0 as SC, L = IDLE.imrae(c), i = Number(c.f.imrae_in ?? 0); c.f.imrae_in = i + 1; for (const l of [L[i % L.length]].flat()) yield l; };
