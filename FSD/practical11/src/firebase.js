import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCZs6JugjY-vO2uvv1tmzYAPDoMd5S_8eQ",
  authDomain: "practical11-1d305.firebaseapp.com",
  projectId: "practical11-1d305",
  storageBucket: "practical11-1d305.firebasestorage.app",
  messagingSenderId: "266051575886",
  appId: "1:266051575886:web:5a6d63be4701ff9e0de31f",
  measurementId: "G-L8BSVFQ42J"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
