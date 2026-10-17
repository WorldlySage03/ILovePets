import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "ilovepets-firewafer.firebaseapp.com",
  projectId: "ilovepets-firewafer",
  storageBucket: "ilovepets-firewafer.firebasestorage.app",
  messagingSenderId: "491588404897",
  appId: "1:491588404897:web:e4c2678c75008ec04852e0",
  measurementId: "G-0ZRR4VKQ9Y",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Analytics is optional and throws in unsupported environments, so guard it
isSupported().then((ok) => ok && getAnalytics(app));