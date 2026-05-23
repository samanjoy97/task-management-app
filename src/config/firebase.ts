// firebase.ts
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// const firebaseConfig = {
//   apiKey: "AIzaSyD9nNqjanzQKiXMXaH4p5IDojkcWkCPr8E",
//   authDomain: "task-management-app-4396c.firebaseapp.com",
//   projectId: "task-management-app-4396c",
//   storageBucket: "task-management-app-4396c.firebasestorage.app",
//   messagingSenderId: "868201927692",
//   appId: "1:868201927692:web:4063da59cb0a04c6f34a29",
//   measurementId: "G-CQ340Q18PD",
// };

console.log(process.env.EXPO_PUBLIC_FIREBASE_API_KEY);

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);

// Type assertion to bypass the missing export
const { getReactNativePersistence } = require("firebase/auth") as {
  getReactNativePersistence: (storage: any) => any;
};

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export const db = getFirestore(app);
