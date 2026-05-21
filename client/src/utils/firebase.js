
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";



const firebaseConfig = {
  apiKey: import.meta.env.VITE_APP_FIREBASE_API_KEY,
  authDomain: "interview-ai-d01b1.firebaseapp.com",
  projectId: "interview-ai-d01b1",
  storageBucket: "interview-ai-d01b1.firebasestorage.app",
  messagingSenderId: "407383477391",
  appId: "1:407383477391:web:8ecb2555675743accd74fa"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider();

export { auth, provider };

