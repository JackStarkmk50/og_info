import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace with your Firebase project configuration
// Get this from Firebase Console > Project Settings > General > Your apps
const firebaseConfig = {
  apiKey: "AIzaSyC9w2OYfbD9oaW9R8Iit0Umycr51FaVjJo",
  authDomain: "offgrid-gamers.firebaseapp.com",
  projectId: "offgrid-gamers",
  storageBucket: "offgrid-gamers.firebasestorage.app",
  messagingSenderId: "835816058606",
  appId: "1:835816058606:web:e40247d77d4fdc648dcdff",
  measurementId: "G-WNDLXX9N6P",
};

const app = initializeApp(firebaseConfig);

// Initialize Auth with persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
export default app;
