import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TEXT, TEXT_DIM } from '../game/constants';

type Props = {
  score: number;
  best: number;
  lastPerfectAt: number;
};

// Top-of-screen score readout. "PERFECT!" pips appear briefly when
// `lastPerfectAt` changes.
export function ScoreHUD({ score, best, lastPerfectAt }: Props) {
  const [showPerfect, setShowPerfect] = useState(false);
  const lastShownAt = useRef(0);

  useEffect(() => {
    if (lastPerfectAt && lastPerfectAt !== lastShownAt.current) {
      lastShownAt.current = lastPerfectAt;
      setShowPerfect(true);
      const t = setTimeout(() => setShowPerfect(false), 600);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [lastPerfectAt]);

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <Text style={styles.score}>{score}</Text>
      <Text style={styles.best}>VAULT RECORD · {best}</Text>
      {showPerfect ? <Text style={styles.perfect}>PERFECT!</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  score: {
    color: TEXT,
    fontSize: 64,
    fontWeight: '700',
    letterSpacing: 2,
  },
  best: {
    color: TEXT_DIM,
    fontSize: 12,
    marginTop: 4,
    letterSpacing: 2,
  },
  perfect: {
    marginTop: 12,
    color: '#F5C518',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 4,
  },
});
