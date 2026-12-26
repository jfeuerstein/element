// Who is at home in the houses one can go into: people of the crowd, with heads and clothes out of the same table.
import { face, fem, mill, type Person, wearing } from '../places/folk';
export const HOSTS: Person[] = wearing([
  { id: 'st.nolla', does: 'stand', x: 0, y: 0, z: 0, yaw: 0, look: { ...mill(1, 2, { ...fem, stout: 1.16, skin: 0xa8704a, hair: 0x3a2622 }), seed: 1 } } as Person,
  { id: 'st.osk', does: 'low', x: 0, y: 0, z: 0, yaw: 0, look: { ...face({ ...fem, hairStyle: 'bob', scale: 0.98, stout: 1.1, skin: 0xc98d62, hair: 0x8a4a2c }), seed: 1 } } as Person,
]);
