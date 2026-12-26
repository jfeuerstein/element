/**
 * Every setting word in one place. The story refers to these through `X`,
 * so the whole world can be renamed by editing this file alone.
 */
export const X = {
  title: 'The Unfinished Atlas', sub: 'Lantern Delta', label: 'An original game',
  arts: 'the four hands', plain: 'plainhand',
  earth: 'stonehand', water: 'tidehand', fire: 'emberhand', air: 'windhand', earths: 'stonehands', waters: 'tidehands', fires: 'emberhands', airs: 'windhands',
  empire: 'the Ember Crown', imperial: 'Crown', provinces: 'the Clay Provinces', floes: 'the Floe Towns', stairs: 'the city of stairs', houses: 'the Wind Houses',
  war: 'the Long War', council: 'the Four Tables', house: 'Meridian House', land: 'the Lantern Delta', ship: 'Patient Heron',
};
/** What stands on the board at a road that is shut, because the land behind it is not there. */
/** The three steps of the atlas, and what is said there once there is more than one sheet of it. */
export const ATLAS = { steps: ['This sheet', 'The land around', 'The whole atlas'], how: 'Scroll to look closer or to step back. Drag to move the sheet.', blank: 'Nobody has drawn the white sheets yet.' };
/** The road to the Stair Country, when the first page of the delta is finished. */
export const NORTH = { title: 'The north road', line: `Past the tunnel it leaves the delta and goes up the river, to ${X.stairs}. The bar is gone.` };
export const SHUT = { label: 'Read the board', text: ['The road is closed for now. The land behind it has not been drawn yet.', 'Below, in another hand: "Come back later. I will leave you a corner of the sheet."'] };
export const DISC_NAME = { earth: 'Stone', water: 'Tide', fire: 'Ember', tools: 'Rope and hook', air: 'Wind' } as const;
export const DISC_VERB = {
  earth: { rise: 'Rise on a pillar of stone', run: 'Run straight up a steep hill', strike: 'Throw a stone' },
  water: { rise: 'Up out of water, or forward over land, on ice', run: 'Freeze a path over water, slide downhill', strike: 'Whip of water' },
  fire: { rise: 'Two bursts into the air', run: 'Start like a shot. In the glider, fly fast and level', strike: 'Push of flame' },
  tools: { rise: 'Throw the hook and swing up', run: 'Run for longer', strike: 'Sling a pebble' },
  air: { rise: 'Leap on the wind', run: 'Run like weather', strike: 'Push of air' },
} as const;
