import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, collection, getDocs, deleteDoc, query, orderBy } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA9Rcz6R72CPQ-TFlUArQS7TbC2aCoPjVA",
  authDomain: "firemovies-d3c6b.firebaseapp.com",
  projectId: "firemovies-d3c6b",
  storageBucket: "firemovies-d3c6b.firebasestorage.app",
  messagingSenderId: "226149164109",
  appId: "1:226149164109:web:3eace64beee4819ed62804"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
