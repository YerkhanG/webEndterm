// One small helper that every API service uses.
// It adds the token header, sends JSON and turns errors into ApiError.

const BASE_URL = "/api";

export const getToken = () => localStorage.getItem("token");
export const setToken = (token) => localStorage.setItem("token", token);
export const clearToken = () => localStorage.removeItem("token");

export class ApiError extends Error {
  constructor(status, data) {
    super("API error");
    this.status = status;
    this.data = data;
  }
}

export async function request(path, { method = "GET", body, params } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Token ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  // build ?a=1&b=2 and skip empty values
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, value);
  });
  const queryString = query.toString() ? `?${query}` : "";

  const response = await fetch(BASE_URL + path + queryString, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
}

// Turn any error into a text we can show to the user
export function errorText(error) {
  if (!(error instanceof ApiError)) return "Cannot reach the server. Try again later.";
  const data = error.data;
  if (!data || typeof data !== "object") return `Something went wrong (${error.status}).`;
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, messages]) => {
      const text = [].concat(messages).join(" ");
      return field === "non_field_errors" ? text : `${field}: ${text}`;
    })
    .join(" | ");
}
