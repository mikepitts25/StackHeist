import {
  ACTIVE_Y,
  BASE_WIDTH,
  BLOCK_HEIGHT,
  MAX_SWING_SPEED,
  PARTICLE_COUNT,
  PARTICLE_LIFETIME_MS,
  PERFECT_RESTORE,
  PERFECT_TOLERANCE,
  SCRAP_FALL_DURATION_MS,
  SPEED_RAMP,
  START_SWING_SPEED,
} from '../constants';
import { makeActive } from '../entities';
import type { GameEvent, GameState, Particle, Scrap } from '../types';

type DispatchFn = (e: GameEvent) => void;
type Touch = { type: string };
type Entities = { state: { value: GameState } };
type UpdateArgs = {
  touches: Touch[];
  dispatch: DispatchFn;
  events: GameEvent[];
};

let nextScrapId = 1;
let nextParticleId = 1;

// A drop is triggered by either:
//  - a 'press' / 'start' touch on the GameEngine
//  - a dispatched { type: 'tap' } event from a Pressable wrapper
function shouldDrop(touches: Touch[], events: GameEvent[]): boolean {
  if (touches.some((t) => t.type === 'press' || t.type === 'start')) return true;
  return events.some((e) => e.type === 'tap');
}

function spawnParticles(x: number, y: number, color: string): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = (Math.PI * 2 * i) / PARTICLE_COUNT + (Math.random() - 0.5) * 0.4;
    const speed = 80 + Math.random() * 120;
    particles.push({
      id: nextParticleId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      size: 3 + Math.random() * 3,
      color,
      ttl: PARTICLE_LIFETIME_MS,
    });
  }
  return particles;
}

export function DropSystem(entities: Entities, args: UpdateArgs): Entities {
  const state = entities.state.value;
  if (state.status !== 'playing' || !state.active) return entities;
  if (!shouldDrop(args.touches, args.events)) return entities;

  const active = state.active;
  const top = state.stack[state.stack.length - 1];

  // Signed overhang of the active block relative to the top: positive means
  // the active block has pushed out to the right of the top.
  const overhang = active.x - top.x;
  const absOverhang = Math.abs(overhang);

  if (absOverhang <= PERFECT_TOLERANCE) {
    // PERFECT — snap to the top, optionally restore some width (capped at base).
    const restoredWidth = Math.min(BASE_WIDTH, top.width + PERFECT_RESTORE);
    const placed = {
      x: top.x,
      width: restoredWidth,
      y: active.y,
      color: active.color,
    };
    state.stack.push(placed);
    state.score += 1;
    state.perfectStreak += 1;
    state.lastPerfectAt = Date.now();
    state.particles.push(
      ...spawnParticles(top.x + top.width / 2, active.y, active.color),
    );
    args.dispatch({ type: 'perfect' });
  } else {
    const newWidth = top.width - absOverhang;
    if (newWidth <= 0) {
      // Game over – the entire active block missed the top.
      state.status = 'gameOver';
      const finalActive = state.active;
      state.active = null;
      // Drop the missed block as a scrap so the player sees the failure.
      state.scraps.push(buildScrap(finalActive.x, finalActive.y, finalActive.width, finalActive.color));
      if (state.score > state.best) state.best = state.score;
      args.dispatch({ type: 'gameOver', score: state.score });
      return entities;
    }

    // Slice: keep the overlap region, drop the overhang as a scrap.
    // overhang > 0 -> active is right of top, so the overlap's left edge is
    // active.x and the scrap sits off the right edge of top.
    // overhang < 0 -> active is left of top, so the overlap's left edge is
    // top.x and the scrap sits to the left of top, starting at active.x.
    const placedX = overhang > 0 ? active.x : top.x;
    const scrapX = overhang > 0 ? top.x + top.width : active.x;
    state.stack.push({
      x: placedX,
      width: newWidth,
      y: active.y,
      color: active.color,
    });
    state.scraps.push(buildScrap(scrapX, active.y, absOverhang, active.color));
    state.score += 1;
    state.perfectStreak = 0;
  }

  // Camera scrolls down by one block height so the next active block sits at
  // the same on-screen Y as the previous one.
  state.cameraTarget += BLOCK_HEIGHT;

  // Spawn the next active block, opposite-side start, ramped speed.
  const next = makeActive(state.stack.length, state.stack[state.stack.length - 1].width);
  next.speed = Math.min(
    MAX_SWING_SPEED,
    START_SWING_SPEED + SPEED_RAMP * state.stack.length,
  );
  next.dir = active.dir === 1 ? -1 : 1;
  next.x = next.dir === 1 ? 8 : 8; // SwingSystem will clamp to bounds next tick
  next.y = ACTIVE_Y;
  state.active = next;

  return entities;
}

function buildScrap(x: number, y: number, width: number, color: string): Scrap {
  return {
    id: nextScrapId++,
    x,
    y,
    width,
    color,
    ttl: SCRAP_FALL_DURATION_MS,
  };
}
