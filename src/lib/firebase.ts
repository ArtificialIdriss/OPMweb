// src/lib/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from 'firebase/storage';
// ✅ Your actual Firebase config:
const firebaseConfig = {
  apiKey: "AIzaSyAe2qOYh8Q73y95cRrLsbUdQhYL4SKPW6E",
  authDomain: "open-mnds.firebaseapp.com",
  projectId: "open-mnds",
  storageBucket: "gs://open-mnds.firebasestorage.app",
  messagingSenderId: "1017891271230",
  appId: "1:1017891271230:web:9ca8a274ea6f78cafb176f"
};

// ✅ Initialize Firebase only once
const app = initializeApp(firebaseConfig);

// ✅ Export services to use in other files
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);