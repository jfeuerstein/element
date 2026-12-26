import type { TC } from './tales';
import type { Y } from './story';
export interface Look { id: string; who: string; at: [number, number]; /** how high, if it does not lie on whatever is topmost there */ y?: number; /** which way its front looks */ yaw?: number; r?: number; label: string; /** what one reads there when somebody else is along */ need: string; say: (c: TC) => Generator<Y, void, any> }
