import { lift as up } from '../game/state';
import type { Ground, Lift, Solid } from '../world/contract';
import type { Col } from '../world/physics';
import type { Terrain } from '../world/terrain';

/** Does what the delta is made of today fit the contract without being changed? The typechecker answers, and `tests/contract.test.mjs` counts. Nothing here is used by the game. */
/** `Terrain` as the contract asks for the ground. Only the last three have to be written. */
export const asGround = (t: Terrain): Ground => ({ height: (x, z) => t.height(x, z), normal: (x, z, e) => t.normal(x, z, e), fresh: (x, z) => t.fresh(x, z), clear: (...a) => t.clear(...a), tint: (what, x, z) => t.sample(t[what], x, z), ready: () => true, drop() {} });
/** Today's obstacles, less the one function that cannot cross. */
export const asSolid = ({ over: _, ...c }: Col): Solid => c;
/** What version 4 does with a save of version 3: nothing that was in it is lost. */
export const lift: Lift = up;
