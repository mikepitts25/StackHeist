import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StatusBar, StyleSheet, View } from 'react-native';
import { GameEngine } from 'react-native-game-engine';

import { initialGameState, makeEntities } from '../game/entities';
import { CameraSystem } from '../game/systems/CameraSystem';
import { DropSystem } from '../game/systems/DropSystem';
import { EffectsSystem } from '../game/systems/EffectsSystem';
import { SwingSystem } from '../game/systems/SwingSystem';
import { StackRenderer } from '../game/renderers/StackRenderer';
import type { GameEvent, GameState } from '../game/types';
import { ScoreHUD } from '../ui/ScoreHUD';
import { GameOverOverlay } from './GameOverOverlay';
import { getBestScore, setBestScore } from '../lib/storage';

export function GameScreen() {
  const [best, setBest] = useState(0);
  const [bestLoaded, setBestLoaded] = useState(false);

  // Mirror of game state used to drive React HUD/overlay layer.
  const [hud, setHud] = useState({
    score: 0,
    best: 0,
    status: 'playing' as GameState['status'],
    lastPerfectAt: 0,
  });

  const engineRef = useRef<GameEngine | null>(null);
  // We allocate the entities object once and mutate the inner state over the
  // lifetime of the screen. This lets us reset the game without forcing the
  // engine to swap entity references.
  const entitiesRef = useRef(makeEntities(0));

  // Load best score on mount, then unblock the engine.
  useEffect(() => {
    let cancelled = false;
    getBestScore().then((b) => {
      if (cancelled) return;
      entitiesRef.current.state.value = initialGameState(b);
      setBest(b);
      setHud((h) => ({ ...h, best: b }));
      setBestLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Build the entities object the engine uses. The `world` entity has a
  // getter that returns the live game state, so each render tick the
  // StackRenderer receives the current state.
  const entities = useMemo(() => {
    const e = entitiesRef.current;
    return {
      state: e.state,
      world: {
        get state(): GameState {
          return e.state.value;
        },
        renderer: (props: { state: GameState }) => <StackRenderer state={props.state} />,
      },
    };
    // bestLoaded gates initial mount; entitiesRef is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bestLoaded]);

  // Mirror the latest game state into React state so HUD/overlay re-render.
  const syncHud = useCallback(() => {
    const s = entitiesRef.current.state.value;
    setHud({
      score: s.score,
      best: s.best,
      status: s.status,
      lastPerfectAt: s.lastPerfectAt,
    });
  }, []);

  const onEvent = useCallback(
    (e: GameEvent | { type: string }) => {
      // RNGE also dispatches 'started' / 'stopped' / 'swapped' lifecycle
      // events – we don't care about those here.
      if (!e || typeof e.type !== 'string') return;

      if (e.type === 'gameOver') {
        const s = entitiesRef.current.state.value;
        if (s.score > best) {
          setBest(s.score);
          setBestScore(s.score);
        }
      }

      if (e.type === 'perfect' || e.type === 'gameOver' || e.type === 'tap') {
        syncHud();
      }
    },
    [best, syncHud],
  );

  const restart = useCallback(() => {
    entitiesRef.current.state.value = initialGameState(best);
    setHud({ score: 0, best, status: 'playing', lastPerfectAt: 0 });
  }, [best]);

  const handleTap = useCallback(() => {
    if (entitiesRef.current.state.value.status !== 'playing') return;
    // RNGE's typings don't expose `dispatch`; it's available on the instance.
    (engineRef.current as unknown as { dispatch: (e: GameEvent) => void } | null)?.dispatch({
      type: 'tap',
    });
  }, []);

  if (!bestLoaded) {
    return <View style={styles.boot} />;
  }

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <GameEngine
        ref={(r) => {
          engineRef.current = r as GameEngine | null;
        }}
        style={styles.engine}
        systems={[SwingSystem, DropSystem, CameraSystem, EffectsSystem]}
        entities={entities}
        onEvent={onEvent}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Drop block"
        style={StyleSheet.absoluteFill}
        onPress={handleTap}
        pointerEvents={hud.status === 'playing' ? 'auto' : 'none'}
      />
      <ScoreHUD score={hud.score} best={hud.best} lastPerfectAt={hud.lastPerfectAt} />
      {hud.status === 'gameOver' ? (
        <GameOverOverlay score={hud.score} best={hud.best} onRestart={restart} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B132B' },
  engine: { flex: 1 },
  boot: { flex: 1, backgroundColor: '#0B132B' },
});
