import AsyncStorage from '@react-native-async-storage/async-storage';

const BEST_KEY = '@stackheist/best';

export async function getBestScore(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(BEST_KEY);
    if (!raw) return 0;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

export async function setBestScore(score: number): Promise<void> {
  try {
    await AsyncStorage.setItem(BEST_KEY, String(score));
  } catch {
    // best-effort; swallow storage errors so the game keeps running.
  }
}
