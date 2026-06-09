import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA5ujHZ0waJveGsTXAaMu53BhwykgPbc5I",
  authDomain: "rkweb-817e0.firebaseapp.com",
  projectId: "rkweb-817e0",
  storageBucket: "rkweb-817e0.firebasestorage.app",
  messagingSenderId: "880753528226",
  appId: "1:880753528226:web:ac4596938e0079458836fb",
  measurementId: "G-S14XZ48EC3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
