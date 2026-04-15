import {
  ACTIVE_Y,
  BASE_WIDTH,
  BLOCK_HEIGHT,
  BLOCK_PALETTE,
  SCREEN_WIDTH,
  START_SWING_SPEED,
  SWING_LEFT,
} from './constants';
import type { ActiveBlock, Block, GameState } from './types';

// Centered ground floor – the player can never miss this one; it just defines
// the starting alignment for the swinging block above it.
function groundBlock(): Block {
  return {
    x: Math.round((SCREEN_WIDTH - BASE_WIDTH) / 2),
    width: BASE_WIDTH,
    y: ACTIVE_Y + BLOCK_HEIGHT,
    color: BLOCK_PALETTE[0],
  };
}

export function makeActive(stackSize: number, width: number): ActiveBlock {
  return {
    x: SWING_LEFT,
    y: ACTIVE_Y,
    width,
    color: BLOCK_PALETTE[stackSize % BLOCK_PALETTE.length],
    dir: 1,
    speed: START_SWING_SPEED,
  };
}

export function initialGameState(best: number): GameState {
  const ground = groundBlock();
  return {
    stack: [ground],
    active: makeActive(1, ground.width),
    status: 'playing',
    score: 0,
    best,
    perfectStreak: 0,
    cameraOffset: 0,
    cameraTarget: 0,
    scraps: [],
    particles: [],
    lastPerfectAt: 0,
  };
}

// Entities consumed by react-native-game-engine. We keep all gameplay state
// in a single `state` entity so systems can pass it around as one object.
// `renderer` is a UI-only entity drawn by the GameEngine.
export function makeEntities(best: number) {
  return {
    state: {
      value: initialGameState(best),
      // RNGE expects each entity to optionally have a `renderer`. The state
      // entity is invisible – its renderer returns null.
      renderer: () => null,
    },
  };
}
