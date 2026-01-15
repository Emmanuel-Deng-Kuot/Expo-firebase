import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ⚠️ IMPORTANT: Replace these values with your own Firebase configuration
// Get your config from: https://console.firebase.google.com/
// 1. Create a new project or select existing one
// 2. Go to Project Settings > Your apps > Web app
// 3. Copy the configuration values below
// 4. Enable Authentication (Email/Password) and Firestore Database

const firebaseConfig = {
  apiKey: "AIzaSyBA6NhNvN094IGcl6Po66-skvaSSCeycCA",
  authDomain: "protracker-51f28.firebaseapp.com",
  projectId: "protracker-51f28",
  storageBucket: "protracker-51f28.firebasestorage.app",
  messagingSenderId: "600647658807",
  appId: "1:600647658807:web:5d1cd9074ef3dc1bb03eb2"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
