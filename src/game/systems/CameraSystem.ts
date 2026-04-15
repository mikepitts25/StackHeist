import { CAMERA_LERP_MS } from '../constants';
import type { GameState } from '../types';

type Entities = { state: { value: GameState } };
type UpdateArgs = { time: { delta: number } };

// Smoothly lerps cameraOffset toward cameraTarget. DropSystem bumps the
// target each successful drop; this system makes the scroll feel soft.
export function CameraSystem(entities: Entities, { time }: UpdateArgs): Entities {
  const state = entities.state.value;
  const diff = state.cameraTarget - state.cameraOffset;
  if (Math.abs(diff) < 0.5) {
    state.cameraOffset = state.cameraTarget;
    return entities;
  }
  // Frame-rate independent exponential approach.
  const t = Math.min(1, time.delta / CAMERA_LERP_MS);
  state.cameraOffset += diff * t;
  return entities;
}
