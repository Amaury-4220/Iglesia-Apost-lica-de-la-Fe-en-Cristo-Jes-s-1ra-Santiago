// lib/auth.js
// ------------------------------------------------------------------
// Maneja la sesión del usuario en el cliente usando localStorage.
// La validación real de usuario/contraseña ocurre en el servidor
// (app/api/auth/login/route.js), nunca en el cliente.
// ------------------------------------------------------------------

const SESSION_KEY = 'dc_session';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 12; // 12 horas

/**
 * Intenta iniciar sesión llamando a la API del servidor.
 * Si es correcto, guarda un token de sesión con fecha de expiración
 * en localStorage.
 */
export async function login(username, password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Usuario o contraseña incorrectos');
  }

  const { token, name, role } = await res.json();

  const session = {
    token,
    username,
    name,
    role,
    expiresAt: Date.now() + SESSION_DURATION_MS,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

/**
 * Borra la sesión activa (cierre de sesión).
 */
export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Devuelve la sesión activa si existe y no ha expirado.
 * Si expiró, la elimina automáticamente y devuelve null.
 */
export function getSession() {
  if (typeof window === 'undefined') return null; // protección SSR

  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    const session = JSON.parse(raw);
    if (!session.expiresAt || Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

/**
 * Atajo booleano para saber si hay sesión activa.
 */
export function isAuthenticated() {
  return getSession() !== null;
}
