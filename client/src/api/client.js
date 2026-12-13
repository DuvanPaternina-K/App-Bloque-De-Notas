// client/src/api/client.js
// Todas las llamadas a la API pasan por aquí.

const TOKEN_KEY = "notes_token";
const USER_KEY = "notes_user";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getSavedUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function request(path, options = {}) {
  const { body, headers, ...rest } = options;
  const token = getToken();

  let response;

  try {
    response = await fetch(`/api${path}`, {
      ...rest,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    const error = new Error("No se pudo conectar con el servidor");
    error.status = 0;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      const esIntentoDeLogin = path === "/auth/login";

      if (token && !esIntentoDeLogin) {
        clearSession();
        window.dispatchEvent(new Event("auth:expired"));
      }
    }

    const error = new Error(data?.error || `Error ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
}