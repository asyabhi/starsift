import AsyncStorage from '@react-native-async-storage/async-storage';

// A tiny JSON cache over AsyncStorage. Failures are swallowed: the cache is an
// optimization, never a source of errors.

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore write failures
  }
}
