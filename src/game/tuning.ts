/** Every feel constant in one place. */
export const TU = {
  walk: 1.8, run: 6.4, sprint: 9.6, accel: 46, airAccel: 15, friction: 52, turn: 13, jump: 7.4, gravity: 21, fallCap: 46, coyote: 0.14, buffer: 0.14,
  climbUp: 3.1, climbCost: 5.2, sprintCost: 4.5, regen: 24, stamina: 100, steep: 0.66,
  glideFwd: 12.5, glideSink: 1.9, glideTurn: 2.3, glideCost: 2.6, skyTop: 230, swim: 3.4, swimFast: 5.2,
  riseV: 14.5, riseCost: 12, riseCd: 0.55, pillarH: 6.5, pillarLife: 26, pillarT: 0.28, jetV: 11.5, jetCost: 16, grappleRange: 38, grappleV: 24,
  skateV: 13, skateCost: 3.2, mountRun: 13.5, mountClimb: 5.2, mountJump: 9.5,
  /** what only one companion can do. Stone: how fast one runs up a steep hill, how far and how steep a road goes, how long it stands */ stairV: 8, roadMax: 34, roadRise: 0.85, roadLife: 300,
  /** tide: the fastest a slide gets downhill, the throw forward, and the room in the sea: its half width, its depth, seconds */ slideMax: 20, slipV: 15, slipT: 0.42, seaR: 15, seaDeep: 13, seaT: 50,
  /** ember: a start like a shot, and heat under the glider */ heatV: 17, heatT: 1.25, heatCost: 8, soar: 1.5, soarCost: 7.5, campT: 240,
  /** rope and eyes: the longer line, and what the kite sees */ hookWick: 1.42, kiteR: 260, kiteT: 75,
  /** seconds the key that asks for help is held to change who walks along */ askHold: 0.34,
  camDist: 5.4, camHeight: 1.62, camK: 16, fov: 60, /** coming into a house the eye goes from here to there, radians round from behind him */ inFrom: 1.5, inTo: 0.98,
  /** New drawings a second for people and animals; 0 moves them smoothly. */
  drawFps: 14,
  /** Seconds everything holds still when a blow lands. */
  hitStop: 0.1, /** a bout: how long someone struck is off their feet, and how high they go */ reelT: 0.5, reelHop: 0.4,
  /** The bout is watched from the side: how much room is kept round the two of them, the lens, and how close they fight. */
  boutRoom: 1.8, boutLow: 2.16, boutFov: 32, boutGap: 2.5, /** room added on the side of the one who is struck */ boutHit: 0.8, /** the same for fire, water and wind, which go on past them, and how far the picture shifts that way besides */ boutWide: 1.5, boutShift: 0.36, /** a turn of the whole figure towards the picture; the drawings in moves.ts open the chest by themselves */ boutTurn: 0, /** and on the side of the one who goes down for good */ boutFall: 1.7,
  /** How far the painted world steps back behind the figures: 0 leaves it as bright as they are, 1 holds it to one quiet hue. */
  stage: 1,
  /** how much light hangs in the air towards the sun, with gaps behind trees and eaves; 0 none */
  air: 1,
  /** Walking a garden (src/spike/garden, docs in kit order M4g). Its mass, kilos; what the water takes, newtons at a metre a second, straight and squared; the same for turning, at a radian a second. */
  bedMass: 8000, bedDrag: 60, bedDrag2: 130, bedTurn: 5200, bedTurn2: 60000,
  /** The force of whoever walks against the pole, newtons, and for the first second; how much more against the way it goes; what he holds just by standing there; what the pole bears when the edge comes up against it. */
  poleForce: 680, poleFirst: 1200, poleBrake: 1.35, poleHold: 300, poleSide: 900,
  /** His pace at the pole, as a part of a run; how far ahead of him his hands are, and with them the pole; how near the edge one has to be; seconds it needs to come up. */
  polePace: 0.5, poleAhead: 0.45, poleEdge: 0.9, poleUp: 0.4,
  /** Two that touch: newtons for a metre one is in the other, and what takes the bounce out. */
  bedSoft: 18000, bedCalm: 40000,
  /** The eye: how far off, how high, and how much of the garden's turning it takes along. */
  bedDist: 7.4, bedHigh: 2.6, bedLook: 0.35,
  /** From how fast on a landing counts as hard, metres a second; her pace on foot, and how fast she lets the garden go when it is she who poles. */
  bedHard: 0.46, bedWalk: 0.9, bedHers: 1.05,
  /** Width of the light along a figure's edge, and of the line round it, in metres. */
  rim: 0.0125, line: 0.0030, /** how much heavier that line gets in a close-up */ lineClose: 0.8,
};
