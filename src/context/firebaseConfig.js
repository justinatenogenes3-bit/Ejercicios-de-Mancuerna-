// firebaseConfig.js

import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCg4fVGSHPpWCy60pTk1CriBBbDM5T9mFo",
  authDomain: "repforce-4243a.firebaseapp.com",
  projectId: "repforce-4243a",
  storageBucket: "repforce-4243a.firebasestorage.app",
  messagingSenderId: "526402706967",
  appId: "1:526402706967:web:63074c3c79f8d3bc08c652",
  measurementId: "G-WZLB1PZ6WH",
};

const app = initializeApp(firebaseConfig);

// ✅ Auth con persistencia en React Native
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// ✅ Firestore (ESTO TE FALTABA)
export const db = getFirestore(app);

// ✅ Storage (para tus videos)
export const storage = getStorage(app);
