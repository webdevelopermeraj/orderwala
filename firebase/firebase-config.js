import { initializeApp } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-storage.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyBf5dESp_AOROGBzYd3V1EOIJcG5TUpRcE",
  authDomain: "orderuae-1432a.firebaseapp.com",
  projectId: "orderuae-1432a",
  storageBucket: "orderuae-1432a.firebasestorage.app",
  messagingSenderId: "827052748622",
  appId: "1:827052748622:web:5a0e13e8049f8af647f81f",
  measurementId: "G-PZ0YJ5KFVK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export modules
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
