// The building kit of the Stair Country, modelled in tools/blender/props/stair. Rows only: how a part looks from afar, and how the houses are put together. What fits on what is written in docs/world/stair-kit.md.
import { addPack, dropPack, type Far } from '../../models/parts';
const FAR: Record<string, [1 | 2, Far]> = {};
/** Nothing of it is in the game before this is called, and nothing after `leaveStair`. */
export const loadStair = async () => addPack('stair', await import('./parts.data'), FAR), leaveStair = () => dropPack('stair');
