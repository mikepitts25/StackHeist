import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TEXT, TEXT_DIM } from '../game/constants';

type Props = {
  score: number;
  best: number;
  onRestart: () => void;
};

export function GameOverOverlay({ score, best, onRestart }: Props) {
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <View style={styles.card}>
        <Text style={styles.title}>HEIST FAILED</Text>
        <Text style={styles.floor}>Floor {score}</Text>
        <Text style={styles.best}>Vault Record · {best}</Text>
        <Pressable style={styles.btn} onPress={onRestart}>
          <Text style={styles.btnText}>TAP TO RETRY</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(11, 19, 43, 0.78)',
  },
  card: {
    paddingVertical: 28,
    paddingHorizontal: 36,
    alignItems: 'center',
  },
  title: {
    color: '#E94B4B',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 4,
  },
  floor: {
    color: TEXT,
    fontSize: 56,
    fontWeight: '700',
    marginTop: 12,
  },
  best: {
    color: TEXT_DIM,
    fontSize: 12,
    letterSpacing: 2,
    marginTop: 4,
  },
  btn: {
    marginTop: 28,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#F5C518',
    borderRadius: 6,
  },
  btnText: {
    color: '#F5C518',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 3,
  },
});
