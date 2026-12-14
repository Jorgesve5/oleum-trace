(function () {
  "use strict";

  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const togglePasswordBtn = document.getElementById("toggle-password");
  const emailErrorEl = document.getElementById("email-error");
  const passwordErrorEl = document.getElementById("password-error");
  const authErrorEl = document.getElementById("auth-error");

  if (!form || !emailInput || !passwordInput || !togglePasswordBtn) {
    return;
  }

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(input, errorEl, message) {
    if (message) {
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      errorEl.classList.remove("d-none");
    } else {
      input.classList.remove("is-invalid");
      input.setAttribute("aria-invalid", "false");
      errorEl.textContent = "";
      errorEl.classList.add("d-none");
    }
  }

  function clearAuthError() {
    if (!authErrorEl) {
      return;
    }
    authErrorEl.textContent = "";
    authErrorEl.classList.add("d-none");
  }

  function showAuthError(message) {
    if (!authErrorEl) {
      return;
    }
    authErrorEl.textContent = message;
    authErrorEl.classList.remove("d-none");
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (!value) {
      setFieldError(emailInput, emailErrorEl, "Introduce tu correo electrónico.");
      return false;
    }
    if (!EMAIL_REGEX.test(value)) {
      setFieldError(
        emailInput,
        emailErrorEl,
        "Introduce un correo electrónico válido (ejemplo: usuario@dominio.com)."
      );
      return false;
    }
    setFieldError(emailInput, emailErrorEl, "");
    return true;
  }

  function validatePassword() {
    if (!passwordInput.value) {
      setFieldError(passwordInput, passwordErrorEl, "Introduce tu contraseña.");
      return false;
    }
    setFieldError(passwordInput, passwordErrorEl, "");
    return true;
  }

  togglePasswordBtn.addEventListener("click", function () {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePasswordBtn.textContent = isHidden ? "Ocultar" : "Mostrar";
    togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
    togglePasswordBtn.setAttribute(
      "aria-label",
      isHidden ? "Ocultar contraseña" : "Mostrar contraseña"
    );
  });

  emailInput.addEventListener("blur", function () {
    if (emailInput.value.trim() !== "" || emailInput.classList.contains("is-invalid")) {
      validateEmail();
    }
  });

  emailInput.addEventListener("input", function () {
    clearAuthError();
    if (emailInput.classList.contains("is-invalid")) {
      validateEmail();
    }
  });

  passwordInput.addEventListener("blur", function () {
    if (passwordInput.value !== "" || passwordInput.classList.contains("is-invalid")) {
      validatePassword();
    }
  });

  passwordInput.addEventListener("input", function () {
    clearAuthError();
    if (passwordInput.classList.contains("is-invalid")) {
      validatePassword();
    }
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearAuthError();

    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();

    if (!isEmailValid) {
      emailInput.focus();
      return;
    }

    if (!isPasswordValid) {
      passwordInput.focus();
      return;
    }

    // Reutiliza el servicio de autenticación si existe en la aplicación
    const authService = window.OleumAuthService;
    if (authService && typeof authService.login === "function") {
      try {
        await authService.login({
          email: emailInput.value.trim(),
          password: passwordInput.value,
        });
      } catch (err) {
        const msg =
          err && err.message
            ? err.message
            : "No se pudo iniciar sesión. Revisa tus credenciales e inténtalo de nuevo.";
        showAuthError(msg);
      }
    }
  });
})();
