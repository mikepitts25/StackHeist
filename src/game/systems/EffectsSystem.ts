import { SCREEN_HEIGHT, SCRAP_FALL_DURATION_MS } from '../constants';
import type { GameState } from '../types';

type Entities = { state: { value: GameState } };
type UpdateArgs = { time: { delta: number } };

// Updates and culls transient visual effects: falling scraps and
// PERFECT-burst particles. Pure side-effect on state, no rendering.
export function EffectsSystem(entities: Entities, { time }: UpdateArgs): Entities {
  const state = entities.state.value;
  const dt = time.delta;
  const dtSec = dt / 1000;

  if (state.scraps.length) {
    const fallSpeed = SCREEN_HEIGHT / (SCRAP_FALL_DURATION_MS / 1000);
    state.scraps = state.scraps
      .map((s) => ({ ...s, y: s.y + fallSpeed * dtSec, ttl: s.ttl - dt }))
      .filter((s) => s.ttl > 0);
  }

  if (state.particles.length) {
    state.particles = state.particles
      .map((p) => ({
        ...p,
        x: p.x + p.vx * dtSec,
        y: p.y + p.vy * dtSec,
        vy: p.vy + 240 * dtSec, // gravity
        ttl: p.ttl - dt,
      }))
      .filter((p) => p.ttl > 0);
  }

  return entities;
}
