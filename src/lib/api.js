const TOKEN_KEY = "purecharge.adminToken";
const EMAIL_KEY = "purecharge.adminEmail";
const ROLE_KEY = "purecharge.adminRole";

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) ?? "";
}

export function getAdminEmail() {
  return localStorage.getItem(EMAIL_KEY) ?? "";
}

export function getAdminRole() {
  return localStorage.getItem(ROLE_KEY) ?? "";
}

export function saveAdminSession(token, email, role = "") {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EMAIL_KEY, email);
  if (role) localStorage.setItem(ROLE_KEY, role);
}

export function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EMAIL_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  const token = getAdminToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`/api${path}`, { ...options, headers });
  if (response.status === 204) return undefined;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === "string" ? data.error : `Request failed (${response.status})`;
    if (response.status === 401 && path !== "/admin/login") {
      clearAdminSession();
    }
    throw new ApiError(message, response.status);
  }
  return data;
}
