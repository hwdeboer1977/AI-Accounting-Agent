// apps/mobile/api.js — thin API client (same backend as web + telegram).
const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";

let token = null;
export const setToken = (t) => (token = t);
const auth = () => (token ? { Authorization: `Bearer ${token}` } : {});

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export async function login(email, password) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await handle(res);
  setToken(data.token);
  return data;
}

// Upload a captured photo (React Native FormData file shape).
export async function uploadPhoto(uri) {
  const name = uri.split("/").pop() || "receipt.jpg";
  const match = /\.(\w+)$/.exec(name);
  const type = match ? `image/${match[1] === "jpg" ? "jpeg" : match[1]}` : "image/jpeg";

  const fd = new FormData();
  fd.append("file", { uri, name, type });
  fd.append("source", "mobile");

  const res = await fetch(`${API_URL}/api/invoices`, {
    method: "POST",
    headers: { ...auth() },
    body: fd,
  });
  return handle(res);
}

export const getInvoice = (id) =>
  fetch(`${API_URL}/api/invoices/${id}`, { headers: auth() }).then(handle);

export const bookInvoice = (id) =>
  fetch(`${API_URL}/api/invoices/${id}/book`, { method: "POST", headers: auth() }).then(handle);

// Poll until the invoice leaves the "processing" state (or times out).
export async function pollUntilReady(id, { tries = 40, interval = 1500 } = {}) {
  for (let i = 0; i < tries; i++) {
    const inv = await getInvoice(id);
    if (inv.status !== "processing") return inv;
    await new Promise((r) => setTimeout(r, interval));
  }
  throw new Error("Timed out waiting for processing");
}
