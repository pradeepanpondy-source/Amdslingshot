import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDz1AeQzIv_1GXbipG7WwRJ1c9YbsPYUaQ",
  authDomain: "amdsling-82284.firebaseapp.com",
  projectId: "amdsling-82284",
  storageBucket: "amdsling-82284.firebasestorage.app",
  messagingSenderId: "237190000038",
  appId: "1:237190000038:web:83691078ad5ab888777367",
  measurementId: "G-PZTSNJKXN8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
