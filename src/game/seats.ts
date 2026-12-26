// From where one sees him while he sits, lies down or holds something in a house: eye, look, angle, in the frame of the room. Found by tools/world/seats.mjs, which asks the triangles of the room whether anything stands in between.
import type { V3 } from '../models/rooms';
export const SEATS: Record<string, Record<string, [V3, V3, number]>> = {
  sail: { stones: [[-0.61, 1.6, 0.58], [-1.02, 0.4, 2.17], 40], cloth: [[-0.81, 0.55, -2.46], [-1.58, 0.87, 0.52], 40], bed: [[4.06, 2, -1.31], [3.42, 0.9, 1.17], 40] },
  bowls: { hearth: [[-2.43, 1.2, -1], [-1.09, 0.38, 0.55], 40], table: [[3.38, 1.6, 1.82], [1.75, 0.4, 1.6], 40], bed: [[1.09, 2, -3.27], [2.31, 0.9, -1.01], 40] },
  tide: { table: [[1.65, 1.6, 1.82], [0.02, 0.4, 1.6], 40] },
  hatch: { bed: [[0.08, 2, -2.15], [-2.33, 0.9, -1.27], 40], edge: [[0.63, 1.2, 2.64], [0.11, 0.38, 0.65], 40], there: [[-1.95, 1.2, 2.01], [-0.04, 0.38, 1.25], 40], warm: [[0.64, 2, 0.54], [-1.49, 0.35, -0.89], 40] },
  border: { hearth: [[1.01, 1.6, 0.5], [0.23, 0.4, 1.95], 40], table: [[0.18, 1.2, -1.97], [-0.34, 0.38, 0.02], 40], bed: [[0.56, 2, -3.52], [-0.66, 0.9, -1.26], 40], bed1: [[2.76, 2, -3.52], [1.54, 0.9, -1.26], 40] },
  root: { seat: [[2.29, 1.66, -1.04], [-0.26, 0.81, -0.7], 40], top: [[-3.74, 1.2, 2.14], [-1.23, 0.87, 0.36], 40] },
  ship: { bed: [[-1.96, 0.55, 2.68], [-0.79, 0.9, 0.39], 40] },
  goose: { bow: [[-0.24, 2, -2.63], [2.42, 0.87, -1.06], 40] },
};
