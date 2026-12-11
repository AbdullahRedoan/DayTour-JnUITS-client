import axios from "axios";

const FALLBACK_API_URL = "http://localhost:5000/api";

/** Base API URL, with a safe local fallback for development. */
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || FALLBACK_API_URL
).replace(/\/+$/, "");

/** Create a tour registration. Axios throws on non-2xx responses. */
export async function submitRegistration(payload) {
  const { data } = await axios.post(`${API_BASE_URL}/registrations`, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
}

/**
 * Look up a registration's public status by Student ID and mobile number.
 * The backend normalizes both values, so raw input can be passed as-is.
 */
export async function lookupRegistrationStatus({ studentId, phone }) {
  const { data } = await axios.get(`${API_BASE_URL}/registrations/status`, {
    params: { studentId, phone },
  });
  return data;
}
