/* ============================================
   forms.js — Lógica compartida para login.html
   y registro.html (pasos, validación, contraseña)
   ============================================ */

/* ── Mostrar / ocultar mensaje de error ── */
function showError(el, show) {
  if (el) el.style.display = show ? "block" : "none";
}

/* ── Ir al paso indicado ── */
function goToStep(from, to) {
  const stepFrom = document.getElementById("step" + from);
  const stepTo = document.getElementById("step" + to);
  const indTo = document.getElementById("step-indicator-" + to);
  const indFrom = document.getElementById("step-indicator-" + from);

  if (stepFrom) stepFrom.style.display = "none";
  if (stepTo) stepTo.style.display = "block";
  if (indTo) indTo.classList.add("active");
  if (indFrom && to < from) indFrom.classList.remove("active");
}

/* ── Indicador de fuerza de contraseña ── */
function initPasswordStrength(inputId, barId, labelId) {
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener("input", function () {
    const span = document.querySelector("#" + barId + " span");
    const label = document.getElementById(labelId);
    const v = this.value.length;

    if (!span || !label) return;

    if (v === 0) {
      span.style.width = "0%";
      span.className = "";
      label.textContent = "";
      label.className = "strength-label";
    } else if (v < 6) {
      span.style.width = "33%";
      span.className = "weak";
      label.textContent = "Contraseña débil";
      label.className = "strength-label weak-text";
    } else if (v < 10) {
      span.style.width = "66%";
      span.className = "medium";
      label.textContent = "Contraseña media";
      label.className = "strength-label medium-text";
    } else {
      span.style.width = "100%";
      span.className = "strong";
      label.textContent = "Contraseña fuerte ✓";
      label.className = "strength-label strong-text";
    }
  });
}

/* ── Validar paso 1 (nombre, apellido, email, contraseña) ── */
function validarPaso1() {
  const name = document.getElementById("name");
  const lastname = document.getElementById("lastname");
  const email = document.getElementById("email");
  const password = document.getElementById("password");

  const emailOk =
    email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());

  if (name) showError(document.getElementById("nameError"), !name.value.trim());
  if (lastname)
    showError(document.getElementById("lastnameError"), !lastname.value.trim());
  if (email) showError(document.getElementById("emailError"), !emailOk);
  if (password)
    showError(
      document.getElementById("passwordError"),
      password.value.length < 8,
    );

  const nameOk = !name || name.value.trim();
  const lastnameOk = !lastname || lastname.value.trim();
  const passOk = !password || password.value.length >= 8;

  return nameOk && lastnameOk && emailOk && passOk;
}

/* ── Validar paso 2 (newsletter) ── */
function validarPaso2() {
  const newsletter = document.getElementById("newsletter");
  if (!newsletter) return true;
  const ok = !!newsletter.value;
  showError(document.getElementById("newsletterError"), !ok);
  return ok;
}

/* ── Inicializar lógica de pasos ── */
document.addEventListener("DOMContentLoaded", function () {
  initPasswordStrength("password", "strengthBar", "strengthLabel");

  const btnStep1 = document.getElementById("btnStep1");
  const btnStep2 = document.getElementById("btnStep2");
  const btnBack = document.getElementById("btnBack");

  if (btnStep1) {
    btnStep1.addEventListener("click", function () {
      if (validarPaso1()) goToStep(1, 2);
    });
  }

  if (btnBack) {
    btnBack.addEventListener("click", function () {
      goToStep(2, 1);
    });
  }

  if (btnStep2) {
    btnStep2.addEventListener("click", function () {
      if (validarPaso2()) goToStep(2, 3);
    });
  }
});
