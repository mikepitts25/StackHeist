export type Block = {
  x: number;
  width: number;
  // y is the top-edge of the block in world coordinates (smaller y = higher
  // floor visually once we apply the camera offset).
  y: number;
  color: string;
};

export type ActiveBlock = {
  x: number;
  width: number;
  y: number;
  color: string;
  // 1 = moving right, -1 = moving left.
  dir: 1 | -1;
  // Horizontal speed in pixels per second.
  speed: number;
};

export type Scrap = {
  id: number;
  x: number;
  y: number;
  width: number;
  color: string;
  // ms remaining before this scrap is culled.
  ttl: number;
};

export type Particle = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  ttl: number;
};

export type GameStatus = 'playing' | 'gameOver';

export type GameState = {
  stack: Block[];
  active: ActiveBlock | null; // null while game is over
  status: GameStatus;
  score: number;
  best: number;
  perfectStreak: number;
  // Vertical world-to-screen translation (added to every drawn y).
  cameraOffset: number;
  // Where cameraOffset is animating to.
  cameraTarget: number;
  scraps: Scrap[];
  particles: Particle[];
  // Timestamp (ms) of last PERFECT, used by the HUD to flash.
  lastPerfectAt: number;
};

// Engine event payloads dispatched between systems / out to the React layer.
export type GameEvent =
  | { type: 'tap' }
  | { type: 'restart' }
  | { type: 'perfect' }
  | { type: 'gameOver'; score: number };
