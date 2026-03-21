// ══════════════════════════════════════════════════
//  auth.js  —  La Perla
//  Maneja login, registro, logout y estado de sesión
// ══════════════════════════════════════════════════

import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ── Registro de nuevo usuario ── */
export async function registrarUsuario({
  nombre,
  apellido,
  email,
  password,
  newsletter,
  estilos,
}) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: `${nombre} ${apellido}` });

  // Guardar perfil extra en Firestore
  await setDoc(doc(db, "usuarios", cred.user.uid), {
    nombre,
    apellido,
    email,
    newsletter,
    estilos,
    creadoEn: serverTimestamp(),
  });

  return cred.user;
}

/* ── Login ── */
export async function loginUsuario(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

/* ── Logout ── */
export async function logoutUsuario() {
  // Solo cierra la sesión; la UI se actualiza mediante el observador de sesión.
  await signOut(auth);
}

/* ── Obtener perfil de Firestore ── */
export async function obtenerPerfil(uid) {
  const snap = await getDoc(doc(db, "usuarios", uid));
  return snap.exists() ? snap.data() : null;
}

/* ── Observador de sesión (útil en navbar) ── */
export function observarSesion(callback) {
  return onAuthStateChanged(auth, callback);
}
