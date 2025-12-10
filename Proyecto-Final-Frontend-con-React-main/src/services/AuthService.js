
// Objetivo: Manejo de sesión simple usando localStorage.


// [Proceso] 1) Leer la sesión (si está guardada) desde localStorage.
function getSession() {
  try {
    const raw = localStorage.getItem("sesionUsuario");
    return raw ? JSON.parse(raw) : null;
  } catch {
    // Si hay un JSON corrupto, lo limpio para evitar errores futuros.
    localStorage.removeItem("sesionUsuario");
    return null;
  }
}

// [Proceso] 2) Guardar el objeto de sesión en localStorage (login).
function setSession(obj) {
  localStorage.setItem("sesionUsuario", JSON.stringify(obj));
}

// [Proceso] 3) Borrar la sesión (logout).
function clearSession() {
  localStorage.removeItem("sesionUsuario");
}

export { getSession, setSession, clearSession };


