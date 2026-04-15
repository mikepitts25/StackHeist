import React from 'react';
import { Canvas, Group, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import {
  BG_BOTTOM,
  BG_TOP,
  BLOCK_HEIGHT,
  PARTICLE_LIFETIME_MS,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  SKYLINE,
} from '../constants';
import type { GameState } from '../types';

type Props = {
  state: GameState;
};

// Single Skia canvas that draws the whole game world: background, stacked
// floors, scraps, the active swinging block, and particle bursts. Re-renders
// every RNGE tick because it reads `state` straight from props.
export function StackRenderer({ state }: Props) {
  const { stack, active, scraps, particles, cameraOffset } = state;

  return (
    <Canvas style={{ flex: 1 }}>
      {/* Sky gradient */}
      <Rect x={0} y={0} width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, SCREEN_HEIGHT)}
          colors={[BG_TOP, BG_BOTTOM]}
        />
      </Rect>

      {/* Skyline silhouette */}
      <Skyline />

      {/* World layer – translated by camera offset */}
      <Group transform={[{ translateY: cameraOffset }]}>
        {stack.map((b, i) => (
          <Rect
            key={`s-${i}`}
            x={b.x}
            y={b.y}
            width={b.width}
            height={BLOCK_HEIGHT}
            color={b.color}
          />
        ))}

        {scraps.map((s) => (
          <Rect
            key={`scrap-${s.id}`}
            x={s.x}
            y={s.y}
            width={s.width}
            height={BLOCK_HEIGHT}
            color={s.color}
            opacity={Math.max(0, s.ttl / 700)}
          />
        ))}

        {active && (
          <Rect
            x={active.x}
            y={active.y}
            width={active.width}
            height={BLOCK_HEIGHT}
            color={active.color}
          />
        )}

        {particles.map((p) => (
          <Rect
            key={`p-${p.id}`}
            x={p.x}
            y={p.y}
            width={p.size}
            height={p.size}
            color={p.color}
            opacity={Math.max(0, p.ttl / PARTICLE_LIFETIME_MS)}
          />
        ))}
      </Group>
    </Canvas>
  );
}

// Static jagged-rooftop silhouette behind the tower – cheap heist atmosphere.
function Skyline() {
  const baseY = SCREEN_HEIGHT * 0.78;
  const buildings: Array<{ x: number; w: number; h: number }> = [];
  let x = -10;
  let seed = 1;
  while (x < SCREEN_WIDTH + 10) {
    // Deterministic pseudo-random so renders are stable.
    seed = (seed * 9301 + 49297) % 233280;
    const w = 30 + (seed % 50);
    const h = 60 + ((seed * 7) % 140);
    buildings.push({ x, w, h });
    x += w + 4;
  }
  return (
    <Group>
      {buildings.map((b, i) => (
        <Rect key={`b-${i}`} x={b.x} y={baseY - b.h} width={b.w} height={b.h + 200} color={SKYLINE} />
      ))}
    </Group>
  );
}
