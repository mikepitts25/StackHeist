import { SWING_LEFT, SWING_RIGHT } from '../constants';
import type { GameState } from '../types';

type Entities = { state: { value: GameState } };
type UpdateArgs = { time: { delta: number } };

// Moves the active block left/right at its current speed, bouncing off the
// screen edges. Speed scales with stack size (set in DropSystem when the
// next active block is spawned).
export function SwingSystem(entities: Entities, { time }: UpdateArgs): Entities {
  const state = entities.state.value;
  if (state.status !== 'playing' || !state.active) return entities;

  const dt = time.delta / 1000;
  const a = state.active;

  let nextX = a.x + a.dir * a.speed * dt;
  const maxX = SWING_RIGHT - a.width;

  if (nextX <= SWING_LEFT) {
    nextX = SWING_LEFT;
    a.dir = 1;
  } else if (nextX >= maxX) {
    nextX = maxX;
    a.dir = -1;
  }

  a.x = nextX;
  return entities;
}
