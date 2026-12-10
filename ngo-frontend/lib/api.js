// In production (Vercel Services) this stays empty and the browser calls the
// same-origin /api bridge, which proxies to the private FastAPI service.
// For local development set NEXT_PUBLIC_API_URL=http://localhost:8000.
export const API = process.env.NEXT_PUBLIC_API_URL || "/api";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(t) {
  localStorage.setItem("token", t);
}

export function clearToken() {
  localStorage.removeItem("token");
}

// Generic JSON request. Throws Error(message) on failure.
export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form; // FormData or URLSearchParams
  } else if (body) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${API}${path}`, { method, headers, body: payload });

  if (res.status === 401 && token) {
    clearToken();
    if (typeof window !== "undefined") window.location.href = "/login";
  }

  let data = null;
  try {
    data = await res.json();
  } catch {}

  if (!res.ok) {
    let msg = `Error ${res.status}`;
    if (data && typeof data.detail === "string") msg = data.detail;
    else if (data && Array.isArray(data.detail))
      msg = data.detail.map((d) => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`).join("; ");
    throw new Error(msg);
  }
  return data;
}

// Downloads a PDF with the auth header and opens it in a new tab.
export async function openPdf(path) {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      msg = (await res.json()).detail || msg;
    } catch {}
    throw new Error(msg);
  }
  const blob = await res.blob();
  window.open(URL.createObjectURL(blob), "_blank");
}
