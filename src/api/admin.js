import axios from "axios";
import { API_BASE_URL } from "./registrations";

const ADMIN_TOKEN_KEY = "jnuits-admin-token";
const ADMIN_OPEN_KEY = "jnuits-admin-open";

/** Fired when a protected request returns 401 so the UI can reset to login. */
export const ADMIN_UNAUTHORIZED_EVENT = "jnuits-admin-unauthorized";

export function getAdminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token) {
  try {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    // Storage can be unavailable in private browsing; the in-memory session
    // still works until the page reloads.
  }
}

export function clearAdminToken() {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Ignore storage failures.
  }
}

/** Remember that the admin view was left open so a refresh keeps it open. */
export function setAdminOpen() {
  try {
    localStorage.setItem(ADMIN_OPEN_KEY, "1");
  } catch {
    // Ignore storage failures.
  }
}

/** Remove the persisted open state (explicit close, sign-out, or 401). */
export function clearAdminOpen() {
  try {
    localStorage.removeItem(ADMIN_OPEN_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function isAdminOpenPersisted() {
  try {
    return localStorage.getItem(ADMIN_OPEN_KEY) === "1";
  } catch {
    return false;
  }
}

/** Axios instance scoped to the admin API with bearer-token injection. */
const adminHttp = axios.create({
  baseURL: `${API_BASE_URL}/admin`,
  headers: { "Content-Type": "application/json" },
});

adminHttp.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminHttp.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const isLoginRequest = String(error?.config?.url ?? "").includes("/login");

    // A 401 on any protected call means the stored session is no longer
    // usable. Clear it and let the dashboard reset to the login screen.
    if (status === 401 && !isLoginRequest) {
      clearAdminToken();
      clearAdminOpen();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(ADMIN_UNAUTHORIZED_EVENT));
      }
    }

    return Promise.reject(error);
  },
);

/** Exchange admin credentials for a JWT. Throws on 401/network errors. */
export async function loginAdmin({ email, password }) {
  const { data } = await adminHttp.post("/login", { email, password });
  return data;
}

/** Verify a stored token and return the admin identity. */
export async function verifyAdminToken() {
  const { data } = await adminHttp.get("/verify");
  return data;
}

/**
 * Fetch all registrations with optional filters.
 * Returns `{ registrations, summary }`.
 */
export async function fetchAdminRegistrations({
  status,
  paymentMethod,
  search,
  signal,
} = {}) {
  const params = {};
  if (status) params.status = status;
  if (paymentMethod) params.paymentMethod = paymentMethod;
  if (search) params.search = search;

  const { data } = await adminHttp.get("/registrations", { params, signal });
  return data;
}

/** Update one registration's status. Returns the updated registration. */
export async function updateAdminRegistrationStatus(id, status) {
  const { data } = await adminHttp.patch(
    `/registrations/${encodeURIComponent(id)}/status`,
    { status },
  );
  return data;
}

/** Delete one registration. Returns `{ message, id }`. */
export async function deleteAdminRegistration(id) {
  const { data } = await adminHttp.delete(
    `/registrations/${encodeURIComponent(id)}`,
  );
  return data;
}
