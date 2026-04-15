import { Dimensions } from 'react-native';

const screen = Dimensions.get('window');

export const SCREEN_WIDTH = screen.width;
export const SCREEN_HEIGHT = screen.height;

export const BLOCK_HEIGHT = 30;
export const BASE_WIDTH = Math.round(SCREEN_WIDTH * 0.6);

// Vertical position (in world coords, before camera offset) where the
// active swinging block sits. The first stacked block (the ground floor)
// sits just below this. As the stack grows, we scroll the camera so the
// active block stays visually in this slot.
export const ACTIVE_Y = Math.round(SCREEN_HEIGHT * 0.45);

// Horizontal swing bounds for the active block (measured for its left edge).
export const SWING_LEFT = 8;
export const SWING_RIGHT = SCREEN_WIDTH - 8;

// Speed in pixels per second. Ramps up as the tower grows.
export const START_SWING_SPEED = 220;
export const SPEED_RAMP = 6;
export const MAX_SWING_SPEED = 520;

// Overhang within this many px (absolute) counts as a PERFECT drop.
export const PERFECT_TOLERANCE = 4;
// Width restored on a perfect drop, capped at BASE_WIDTH.
export const PERFECT_RESTORE = 6;

// Camera follows the top of the stack so the active block stays at ACTIVE_Y.
// The camera shifts down by BLOCK_HEIGHT each successful drop, lerped over
// CAMERA_LERP_MS for a soft scroll feel.
export const CAMERA_LERP_MS = 220;

// How far down (off the bottom of the screen) a falling scrap travels before
// being culled.
export const SCRAP_FALL_DURATION_MS = 700;

// Particle burst timings.
export const PARTICLE_LIFETIME_MS = 450;
export const PARTICLE_COUNT = 12;

// Heist palette – cycles through these so the tower has visual variety.
export const BLOCK_PALETTE: string[] = [
  '#F5C518', // vault gold
  '#34D1BF',  // teal laser
  '#E94B4B',  // alarm red
  '#7C5CFF',  // neon violet
];

export const BG_TOP = '#0B132B';
export const BG_BOTTOM = '#1C2541';
export const SKYLINE = '#0A0F1F';
export const TEXT = '#FFFFFF';
export const TEXT_DIM = '#9DB4D6';

// Placeholder for a future vault-reveal milestone (next milestone, not MVP).
export const MILESTONE_FLOOR = 50;
