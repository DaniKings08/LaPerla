// ══════════════════════════════════════════════════
//  ui.js  —  La Perla
//  Helpers de interfaz reutilizables
// ══════════════════════════════════════════════════

/* ── Toast de notificación ── */
export function mostrarToast(msg, duracion = 2800) {
  let toast = document.getElementById("cartToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "cartToast";
    toast.className = "cart-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), duracion);
}

/* ── Mostrar/ocultar spinner de carga ── */
export function mostrarCargando(mostrar = true) {
  let spinner = document.getElementById("globalSpinner");
  if (!spinner && mostrar) {
    spinner = document.createElement("div");
    spinner.id = "globalSpinner";
    spinner.innerHTML = `<div class="spinner"></div>`;
    spinner.style.cssText = `
      position:fixed;top:0;left:0;width:100%;height:100%;
      background:rgba(0,0,0,0.25);display:flex;
      align-items:center;justify-content:center;z-index:9999`;
    document.body.appendChild(spinner);
  } else if (spinner) {
    spinner.style.display = mostrar ? "flex" : "none";
  }
}
