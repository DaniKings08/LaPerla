// ══════════════════════════════════════════════════
//  productos.js  —  La Perla
//  Carga productos desde Firestore y los renderiza.
//  También contiene seed() para poblar la BD inicial.
// ══════════════════════════════════════════════════

import { db, auth } from "./firebase-config.js";
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { agregarAlCarrito } from "./carrito.js";
import { mostrarToast } from "./ui.js";

const COL = "productos";

/* ── Formatear precio COP ── */
export const fmt = (v) => "$" + Number(v).toLocaleString("es-CO") + " COP";

/* ── Obtener todos los productos ── */
export async function obtenerProductos(filtros = {}) {
  let q = collection(db, COL);
  const constraints = [];

  if (filtros.categoria)
    constraints.push(where("categoria", "==", filtros.categoria));
  if (filtros.liga) constraints.push(where("liga", "==", filtros.liga));

  q = constraints.length ? query(q, ...constraints) : query(q);
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* ── Renderizar grid de productos destacados (index.html) ── */
export async function renderizarDestacados(contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;
  contenedor.innerHTML = `<p style="color:#888">Cargando productos…</p>`;

  try {
    const productos = await obtenerProductos({ categoria: "destacado" });
    if (!productos.length) {
      contenedor.innerHTML = `<p style="color:#888">Sin productos destacados aún.</p>`;
      return;
    }
    contenedor.innerHTML = productos.map((p) => crearCardDestacado(p)).join("");
  } catch (e) {
    console.error(e);
    contenedor.innerHTML = `<p style="color:#c00">Error al cargar productos.</p>`;
  }
}

/* ── Renderizar grid de camisas (page.html) ── */
export async function renderizarCamisas(contenedorId, liga = "todos") {
  const contenedor = document.getElementById(contenedorId);
  const sinRes = document.getElementById("sinResultados");
  const conteo = document.getElementById("conteo");
  if (!contenedor) return;

  contenedor.innerHTML = `<p style="color:#888">Cargando camisas…</p>`;

  try {
    const filtros =
      liga === "todos"
        ? { categoria: "camisa" }
        : { categoria: "camisa", liga };
    const camisas = await obtenerProductos(filtros);
    const html = camisas
      .filter((c) => c.imagen)
      .map((c) => crearCardCamisa(c))
      .join("");
    contenedor.innerHTML = html || "";
    const visibles = camisas.filter((c) => c.imagen).length;
    if (sinRes) sinRes.style.display = visibles === 0 ? "block" : "none";
    if (conteo)
      conteo.textContent = visibles
        ? `${visibles} camisa${visibles !== 1 ? "s" : ""} encontrada${visibles !== 1 ? "s" : ""}`
        : "";
  } catch (e) {
    console.error(e);
    contenedor.innerHTML = `<p style="color:#c00">Error al cargar camisas.</p>`;
  }
}

/* ── Card para index.html ── */
function crearCardDestacado(p) {
  return `
    <article class="card">
      <img src="${p.imagen}" alt="${p.alt || p.nombre}" loading="lazy" />
      <h2>${p.nombre}</h2>
      <p class="precio">${fmt(p.precio)}</p>
      <p class="descripcion">${p.descripcion || ""}</p>
      <button class="button" onclick="window._agregarCarrito('${p.id}','${p.nombre}',${p.precio},'${p.imagen}')">
        Agregar al carrito
      </button>
    </article>`;
}

/* ── Card para page.html ── */
function crearCardCamisa(c) {
  const specs = (c.specs || []).map((s) => `<li>${s}</li>`).join("");
  const badge = c.envioGratis
    ? `<span class="badge-envio">Envío gratis</span>`
    : "";
  return `
    <article class="card" data-liga="${c.liga}">
      <span class="badge-liga ${c.liga}">${c.ligaLabel || c.liga}</span>
      <h2>${c.nombre}</h2>
      <img src="${c.imagen}" alt="${c.alt || c.nombre}" loading="lazy" />
      <div class="details">
        <p class="precio">${fmt(c.precio)} ${badge}</p>
        <p class="descripcion">${c.descripcion || ""}</p>
        <div class="specifications"><h3>Especificaciones</h3><ul>${specs}</ul></div>
      </div>
      <button class="button" onclick="window._agregarCarrito('${c.id}','${c.nombre}',${c.precio},'${c.imagen}')">
        Agregar al carrito
      </button>
    </article>`;
}

/* ── Handler global para agregar al carrito desde HTML ── */
window._agregarCarrito = async (id, nombre, precio, imagen) => {
  if (!auth.currentUser) {
    mostrarToast(
      "⚠️ Debes iniciar sesión para agregar productos al carrito."
    );
    if (typeof window._showLoginOverlay === "function") {
      window._showLoginOverlay();
    }
    return;
  }

  await agregarAlCarrito({ id, nombre, precio, imagen, cantidad: 1 });
  mostrarToast(`✅ "${nombre}" se agregó a tu carrito`);
};

/* ══════════════════════════════════════════════════
   SEED: poblar Firestore con datos iniciales.
   Llama una sola vez desde la consola del navegador:
   > import('./js/productos.js').then(m => m.seed())
   ══════════════════════════════════════════════════ */
export async function seed() {
  const productos = [
    // ── Destacados (index) ──
    {
      nombre: "Gafas Sol Doradas",
      precio: 85000,
      imagen:
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
      alt: "Gafas de sol doradas estilo retro",
      descripcion:
        "Estilo retro con montura dorada. Perfectas para cualquier ocasión.",
      categoria: "destacado",
      liga: null,
      ligaLabel: null,
      specs: [],
      envioGratis: true,
    },
    {
      nombre: "Accesorio Vintage",
      precio: 45000,
      imagen:
        "https://images.unsplash.com/photo-1611078489935-0cb964de46d6?w=600&q=80",
      alt: "Accesorio vintage exclusivo",
      descripcion: "Pieza única de colección. Edición limitada.",
      categoria: "destacado",
      liga: null,
      ligaLabel: null,
      specs: [],
      envioGratis: false,
    },
    // ── Camisas retro (page) ──
    {
      nombre: "Santos F.C. 2012/13",
      precio: 110000,
      imagen:
        "https://www.camisetasfutbolybaloncesto.com/wp-content/uploads/2023/10/IMG-5812-700x700.jpg",
      alt: "Camiseta retro Santos FC blanca 2012-2013",
      descripcion:
        "La camiseta con la que Neymar se despidió del Santos. Historia pura.",
      categoria: "camisa",
      liga: "libertad",
      ligaLabel: "Libertadores",
      specs: ["Material: Algodón", "Tallas: S, M, L, XL", "Color: Blanco"],
      envioGratis: false,
    },
    {
      nombre: "AC Milán 2006/07 Visitante",
      precio: 150000,
      imagen:
        "https://acdn-us.mitiendanube.com/stores/005/114/469/products/3f4fe178d1aa36ff17f2d40d8e00beb3-7729ebbe142b32240517247903644076-1024-1024.webp",
      alt: "Camiseta retro AC Milán visitante 2006-2007",
      descripcion:
        "Retro de colección. Una pieza que pasó a la historia del fútbol.",
      categoria: "camisa",
      liga: "seriea",
      ligaLabel: "Serie A",
      specs: [
        "Material: Algodón",
        "Tallas: S, M, L, XL",
        "Color: Blanco con rojo",
      ],
      envioGratis: false,
    },
    {
      nombre: "Colombia – Edición Centenario",
      precio: 130000,
      imagen:
        "https://acdn-us.mitiendanube.com/stores/005/114/469/products/sg-11134201-7rdwk-m1fuogxtylag5e-188e32823d59fe52ae17291446393697-1024-1024.webp",
      alt: "Camiseta Colombia edición centenario",
      descripcion:
        "Apoya a tu selección con el mejor estilo. Edición limitada.",
      categoria: "camisa",
      liga: "seleccion",
      ligaLabel: "Selecciones",
      specs: [
        "Material: Algodón",
        "Tallas: S, M, L, XL",
        "Color: Original selección",
      ],
      envioGratis: true,
    },
    {
      nombre: "Colombia – Edición Especial",
      precio: 130000,
      imagen:
        "https://herika.com.co/wp-content/uploads/2024/11/4399f38b-fb39-432f-bbee-7ab25a5e87f9.jpeg",
      alt: "Camiseta Colombia edición especial",
      descripcion:
        "Otra joya de nuestra selección. Edición limitada muy codiciada.",
      categoria: "camisa",
      liga: "seleccion",
      ligaLabel: "Selecciones",
      specs: [
        "Material: Algodón",
        "Tallas: S, M, L, XL",
        "Color: Original selección",
      ],
      envioGratis: true,
    },
  ];

  const col = collection(db, "productos");
  for (const p of productos) {
    await addDoc(col, { ...p, creadoEn: serverTimestamp() });
  }
  console.log("✅ Seed completado — productos cargados en Firestore");
}
