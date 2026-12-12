import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyACio2s0ohnuA6ig3nHj_RrMCpM_h7amrM",
  authDomain: "deutschpfad-fc2f9.firebaseapp.com",
  projectId: "deutschpfad-fc2f9",
  storageBucket: "deutschpfad-fc2f9.firebasestorage.app",
  messagingSenderId: "948628763035",
  appId: "1:948628763035:web:6b7f187f98ef00d692b13e",
  measurementId: "G-XSZ7EEBZKN"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);


// Initialize Authentication
export const auth = getAuth(app);


// Initialize Firestore
export const db = getFirestore(app);


// Google Authentication Provider
export const googleProvider = new GoogleAuthProvider();