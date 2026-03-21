// ══════════════════════════════════════════════════
//  carrito.js  —  La Perla
//  Carrito persistente en Firestore por usuario.
//  Si no hay sesión usa localStorage como fallback.
// ══════════════════════════════════════════════════

import { auth, db } from "./firebase-config.js";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const LS_KEY = "laperla_carrito";

/* ── Referencia al doc del carrito del usuario ── */
function carritoRef(uid) {
  return doc(db, "carritos", uid);
}

/* ── Leer carrito ── */
export async function leerCarrito() {
  const user = auth.currentUser;
  if (!user) {
    return JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  }
  const snap = await getDoc(carritoRef(user.uid));
  return snap.exists() ? snap.data().items || [] : [];
}

/* ── Agregar item ── */
export async function agregarAlCarrito(item) {
  // item = { id, nombre, precio, imagen, cantidad }
  const user = auth.currentUser;
  if (!user) {
    const carrito = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
    const idx = carrito.findIndex((i) => i.id === item.id);
    if (idx >= 0) carrito[idx].cantidad += item.cantidad || 1;
    else carrito.push({ ...item, cantidad: item.cantidad || 1 });
    localStorage.setItem(LS_KEY, JSON.stringify(carrito));
    return;
  }

  const snap = await getDoc(carritoRef(user.uid));
  if (!snap.exists()) {
    await setDoc(carritoRef(user.uid), {
      items: [item],
      actualizadoEn: new Date(),
    });
    return;
  }

  const items = snap.data().items || [];
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx >= 0) {
    items[idx].cantidad += item.cantidad || 1;
    await updateDoc(carritoRef(user.uid), { items, actualizadoEn: new Date() });
  } else {
    await updateDoc(carritoRef(user.uid), {
      items: arrayUnion({ ...item, cantidad: item.cantidad || 1 }),
      actualizadoEn: new Date(),
    });
  }
}

/* ── Eliminar item ── */
export async function eliminarDelCarrito(item) {
  const user = auth.currentUser;
  if (!user) {
    let carrito = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
    carrito = carrito.filter((i) => i.id !== item.id);
    localStorage.setItem(LS_KEY, JSON.stringify(carrito));
    return;
  }
  await updateDoc(carritoRef(user.uid), { items: arrayRemove(item) });
}

/* ── Vaciar carrito ── */
export async function vaciarCarrito() {
  const user = auth.currentUser;
  if (!user) {
    localStorage.removeItem(LS_KEY);
    return;
  }
  await setDoc(carritoRef(user.uid), { items: [], actualizadoEn: new Date() });
}

/* ── Escuchar cambios en tiempo real ── */
export function escucharCarrito(callback) {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      callback(JSON.parse(localStorage.getItem(LS_KEY) || "[]"));
      return;
    }
    onSnapshot(carritoRef(user.uid), (snap) => {
      callback(snap.exists() ? snap.data().items || [] : []);
    });
  });
}

/* ── Migrar carrito local al iniciar sesión ── */
export async function migrarCarritoLocal(uid) {
  const local = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  if (!local.length) return;
  const snap = await getDoc(carritoRef(uid));
  const items = snap.exists() ? snap.data().items || [] : [];
  for (const item of local) {
    const idx = items.findIndex((i) => i.id === item.id);
    if (idx >= 0) items[idx].cantidad += item.cantidad;
    else items.push(item);
  }
  await setDoc(carritoRef(uid), { items, actualizadoEn: new Date() });
  localStorage.removeItem(LS_KEY);
}
