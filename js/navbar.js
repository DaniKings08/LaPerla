/* ============================================
   navbar.js — Inyecta el header y footer en
   todas las páginas automáticamente.
   
   USO: Agregar al final del <body>:
   <script src="js/navbar.js"></script>
   ============================================ */

(function () {
  /* ── Detectar si estamos en login/registro (sin hero-banner) ── */
  const isFormPage = document.body.classList.contains("form-page");

  /* ── HTML del Header + Nav ── */
  const navHTML = `
    <header>
      <a href="index.html">
        <img src="icons/perla.png" alt="Logotipo La Perla" />
      </a>
      <div class="microcopia">
        <h1>La Perla</h1>
        <p class="subtitle">Moda exótica y elegante para quienes se atreven a destacar.</p>
      </div>
    </header>
 
    <nav class="menu" aria-label="Navegación principal">
      <ul>
        <li class="dropdown"><a href="index.html">Inicio</a></li>
        <li class="dropdown">
          <a href="#">¿Qué buscas? ▾</a>
          <ul class="dropdown-content">
            <li><a href="#">Gafas</a></li>
            <li><a href="#">Zapatos</a></li>
            <li><a href="#">Accesorios</a></li>
            <li><a href="#">Ropa para niño</a></li>
            <li><a href="page.html">Divisas retro</a></li>
          </ul>
        </li>
        <li class="dropdown">
          <a href="#">Contacto ▾</a>
          <ul class="dropdown-content">
            <li><a href="#">WhatsApp</a></li>
            <li><a href="#">Instagram</a></li>
            <li><a href="#">Correo</a></li>
          </ul>
        </li>
      </ul>
      <div class="nav-right">
        <input type="search" class="search-input" placeholder="Buscar productos..." aria-label="Buscar productos" />
      <ul class="Usuario">
        <li id="nav-login"><a href="login.html">Iniciar sesión</a></li>
        <li id="nav-registro"><a href="registro.html" class="btn-register">Registrarse</a></li>
        <li id="nav-logout" style="display:none">
          <a href="#" id="btn-logout">Cerrar sesión</a>
        </li>
      </ul>
      </div>
    </nav>
 
    ${
      !isFormPage
        ? `
    <div class="hero-banner">
      <p>🚚 <strong>Envío gratis</strong> en pedidos superiores a $150.000 COP &nbsp;·&nbsp; 🏷️ Nuevas colecciones cada semana</p>
    </div>`
        : ""
    }
  `;

  /* ── HTML del Footer ── */
  const footerHTML = `
    <footer>
      <p>&copy; ${new Date().getFullYear()} La Perla. Todos los derechos reservados.</p>
      <nav aria-label="Pie de página">
        <a href="login.html">Crear cuenta</a> ·
        <a href="page.html">Colecciones</a> ·
        <a href="registro.html">Registrarse</a>
      </nav>
    </footer>
  `;

  /* ── Inyectar al inicio del body ── */
  document.body.insertAdjacentHTML("afterbegin", navHTML);

  /* ── Inyectar al final del body ── */
  document.body.insertAdjacentHTML("beforeend", footerHTML);

  /* ── Overlay de login para usuarios no autenticados ── */
  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <div id="loginOverlay" class="login-overlay" role="dialog" aria-modal="true" hidden>
      <div class="login-modal" role="document">
        <button type="button" class="login-close" aria-label="Cerrar">×</button>
        <h2>Inicia sesión para continuar</h2>
        <p>Debes iniciar sesión para agregar productos al carrito.</p>

        <div class="form-group">
          <label for="overlayEmail">Correo electrónico</label>
          <input id="overlayEmail" type="email" autocomplete="email" />
          <div class="error-message" id="overlayEmailError"></div>
        </div>

        <div class="form-group">
          <label for="overlayPassword">Contraseña</label>
          <input id="overlayPassword" type="password" autocomplete="current-password" />
          <div class="error-message" id="overlayPasswordError"></div>
        </div>

        <div class="error-message" id="overlayFirebaseError"></div>

        <button type="button" id="overlayLoginBtn" class="btn-primary">
          Iniciar sesión
        </button>

        <p style="margin-top: 12px; font-size: 13px; color: #888;">
          ¿No tienes cuenta? <a href="registro.html">Regístrate aquí</a>
        </p>
      </div>
    </div>
    `,
  );

  const overlay = document.getElementById("loginOverlay");
  const modal = overlay.querySelector(".login-modal");
  const closeBtn = overlay.querySelector(".login-close");
  const emailInput = document.getElementById("overlayEmail");
  const passwordInput = document.getElementById("overlayPassword");
  const emailError = document.getElementById("overlayEmailError");
  const passwordError = document.getElementById("overlayPasswordError");
  const firebaseError = document.getElementById("overlayFirebaseError");
  const loginBtn = document.getElementById("overlayLoginBtn");

  const showOverlay = () => {
    if (!overlay) return;
    overlay.hidden = false;
    overlay.style.display = "flex";
    emailInput.focus();
  };

  const hideOverlay = () => {
    if (!overlay) return;
    overlay.hidden = true;
    overlay.style.display = "none";
    emailInput.value = "";
    passwordInput.value = "";
    emailError.textContent = "";
    passwordError.textContent = "";
    firebaseError.textContent = "";
  };

  const validateLoginForm = () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    emailError.textContent = emailValido ? "" : "Ingresa un correo válido.";
    passwordError.textContent =
      password.length >= 8
        ? ""
        : "La contraseña debe tener al menos 8 caracteres.";
    return emailValido && password.length >= 8;
  };

  const tryLogin = async () => {
    if (!validateLoginForm()) return;

    loginBtn.textContent = "Verificando…";
    loginBtn.disabled = true;
    firebaseError.textContent = "";

    try {
      const { loginUsuario } = await import("./js/auth.js");
      await loginUsuario(emailInput.value.trim(), passwordInput.value);
      hideOverlay();
      // no redirigimos; la página actual seguirá activa
    } catch (e) {
      const msgs = {
        "auth/user-not-found": "No encontramos una cuenta con ese correo.",
        "auth/wrong-password": "Contraseña incorrecta. Inténtalo de nuevo.",
        "auth/invalid-credential": "Correo o contraseña incorrectos.",
        "auth/too-many-requests": "Demasiados intentos. Espera un momento.",
      };
      firebaseError.textContent =
        msgs[e.code] || "Error al iniciar sesión. Intenta de nuevo.";
    } finally {
      loginBtn.textContent = "Iniciar sesión";
      loginBtn.disabled = false;
    }
  };

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      hideOverlay();
    }
  });

  closeBtn.addEventListener("click", hideOverlay);

  loginBtn.addEventListener("click", tryLogin);

  emailInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      tryLogin();
    }
  });

  passwordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      tryLogin();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) {
      hideOverlay();
    }
  });

  window._showLoginOverlay = showOverlay;
  window._hideLoginOverlay = hideOverlay;

  /* ── Marcar enlace activo en el nav ── */
  const currentPage = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".menu a").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.style.fontWeight = "700";
      link.style.color = "var(--accent)";
    }
  });
})();
