import Constants from 'expo-constants';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const fallbackCfg = {
  apiKey: "AIzaSyAkHedLF3Vz99HEB7d7WrJ-jHH2a-mPSP0",
  authDomain: "reactnativepbp.firebaseapp.com",
  projectId: "reactnativepbp",
  storageBucket: "reactnativepbp.firebasestorage.app",
  messagingSenderId: "914599876096",
  appId: "1:914599876096:web:be70b91623c6dc984f2ae5",
  measurementId: "G-HC6602SNJS",
};

function getFirebaseConfig() {
  const extra = Constants?.expoConfig?.extra || Constants?.manifest?.extra || {};
  const cfg = extra.firebase || fallbackCfg;
  const required = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId',
  ];
  for (const k of required) {
    if (!cfg[k]) throw new Error('Missing Firebase config: ' + k);
  }
  return cfg;
}

let app;
export function getFirebaseApp() {
  if (!app) {
    const cfg = getFirebaseConfig();
    app = getApps().length ? getApps()[0] : initializeApp(cfg);
  }
  return app;
}

export function getFirebaseAuth() {
  const app = getFirebaseApp();
  if (Platform.OS === 'web') {
    return getAuth(app);
  }
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    return getAuth(app);
  }
}

export function getDb() {
  return getFirestore(getFirebaseApp());
}