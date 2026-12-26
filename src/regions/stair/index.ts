import type { Region } from '../../world/contract';
import { PACKS, STAIR_ROOFS } from './parts';
import { close, open } from './people';
import { PLACES } from './places';
import { spawns } from './play/cast';
import { chairs, nobody } from './play/props';
import { hurdles } from './play/hurdles';
import { belfry } from './play/belfry';
import { gates } from './play/gate5';
import { side } from './play/side';
import { LM, PAGES, TALK } from './story';

/** The Stair Country, put together: each part comes from the folder of whoever builds it. `bare.ts` still knows the way on foot through it, for the tools. */
const region: Region = { id: 'stair', places: [...PLACES, nobody, chairs, hurdles, belfry, gates], packs: PACKS, roofs: STAIR_ROOFS, get people() { return spawns(); }, pages: PAGES, landmarks: LM, talk: TALK, side, proofs: [], fires: {}, keys: null, air: null, open, close };
export default region;
