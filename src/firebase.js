import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyA4YoFAV6IK4hjaCz4Wet6rZ0zMd8Hx5q0',
  authDomain: 'bpo-tracker-72e66.firebaseapp.com',
  projectId: 'bpo-tracker-72e66',
  storageBucket: 'bpo-tracker-72e66.firebasestorage.app',
  messagingSenderId: '836356337241',
  appId: '1:836356337241:web:3ed6681af4ef9b3b1c8b48',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
