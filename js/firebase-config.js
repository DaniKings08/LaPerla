// ══════════════════════════════════════════════════
//  firebase-config.js  —  La Perla
//  ⚠️  REEMPLAZA los valores de firebaseConfig con
//      los de TU proyecto en Firebase Console.
// ══════════════════════════════════════════════════

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 🔑 PEGA AQUÍ TU CONFIGURACIÓN DE FIREBASE CONSOLE
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBDzuIZk8-WhrsCSbfDhBBwByTfneVSIZw",
  authDomain: "la-perla-a506e.firebaseapp.com",
  projectId: "la-perla-a506e",
  storageBucket: "la-perla-a506e.firebasestorage.app",
  messagingSenderId: "736498093949",
  appId: "1:736498093949:web:c0ca099230ee6d3b428614",
  measurementId: "G-7HXC2PLGH3",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
