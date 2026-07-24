// apps/web/lib/api.js — client-side API wrapper (token in localStorage).
"use client";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const TOKEN_KEY = "aa_token";

export const getToken = () =>
  typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

function authHeaders() {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

async function handle(res) {
  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Unauthorized");
  }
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
  return handle(res);
}

export const listInvoices = () =>
  fetch(`${API_URL}/api/invoices`, { headers: authHeaders() }).then(handle);

export const getInvoice = (id) =>
  fetch(`${API_URL}/api/invoices/${id}`, { headers: authHeaders() }).then(handle);

export async function uploadInvoice(file) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("source", "web");
  const res = await fetch(`${API_URL}/api/invoices`, {
    method: "POST",
    headers: authHeaders(),
    body: fd,
  });
  return handle(res);
}

export const patchInvoice = (id, updates) =>
  fetch(`${API_URL}/api/invoices/${id}`, {
    method: "PATCH",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  }).then(handle);

export const bookInvoice = (id) =>
  fetch(`${API_URL}/api/invoices/${id}/book`, {
    method: "POST",
    headers: authHeaders(),
  }).then(handle);

export const exportMoneybird = (id) =>
  fetch(`${API_URL}/api/invoices/${id}/export-moneybird`, {
    method: "POST",
    headers: authHeaders(),
  }).then(handle);

export const dashboardSummary = (month) =>
  fetch(`${API_URL}/api/dashboard/summary?month=${month}`, {
    headers: authHeaders(),
  }).then(handle);

export const dashboardMonths = () =>
  fetch(`${API_URL}/api/dashboard/months`, { headers: authHeaders() }).then(handle);

// Fetch the original document as an object URL (auth header can't ride on <img src>).
export async function fetchFileObjectUrl(id) {
  const res = await fetch(`${API_URL}/api/invoices/${id}/file`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("File not found");
  const blob = await res.blob();
  return { url: URL.createObjectURL(blob), type: blob.type };
}
