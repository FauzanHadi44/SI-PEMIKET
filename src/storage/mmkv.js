import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

let storageInstance;
let MMKVClass;
const isExpoGo = Constants?.appOwnership === 'expo';

function ensureMMKVLoaded() {
  if (MMKVClass || isExpoGo) return;
  try {
    const mod = require('react-native-mmkv');
    MMKVClass = mod?.MMKV;
  } catch (e) {
    MMKVClass = undefined;
  }
}

export function getStorage() {
  if (!storageInstance && !isExpoGo) {
    ensureMMKVLoaded();
    if (MMKVClass) storageInstance = new MMKVClass({ id: 'app-storage' });
  }
  return storageInstance;
}

export const sessionKeys = {
  user: 'session_user',
};

export function saveJSON(key, value) {
  const s = getStorage();
  if (s) s.set(key, JSON.stringify(value || {}));
  else return AsyncStorage.setItem(key, JSON.stringify(value || {}));
}

export function getJSON(key) {
  const s = getStorage();
  const raw = s ? s.getString(key) : null;
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function remove(key) {
  const s = getStorage();
  if (s) s.delete(key);
  else return AsyncStorage.removeItem(key);
}