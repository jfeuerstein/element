import type { Region } from '../../world/contract';
import { PACKS, STAIR_ROOFS } from './parts';
import { close, open } from './people';
import { PLACES } from './places';
import { spawns } from './play/cast';
import { chairs, nobody } from './play/props';
import { hurdles } from './play/hurdles';
import { belfry } from './play/belfry';
import { side } from './play/side';
import { gate } from './rooms/gate';
import { works } from './rooms/works';
import { LM, PAGES, TALK } from './story';
import { called } from './story/called';

/** The Stair Country, put together: each part comes from the folder of whoever builds it. `bare.ts` still knows the way on foot through it, for the tools. */
const region: Region = { id: 'stair', round: true, places: [...PLACES, nobody, chairs, hurdles, belfry], packs: PACKS, roofs: STAIR_ROOFS, get people() { return spawns(); }, pages: PAGES, landmarks: LM, called, talk: TALK, side: (g, T) => works(g, T, gate(g, T, side(g, T))), proofs: [], fires: {}, keys: null, air: null, open, close };
export default region;
