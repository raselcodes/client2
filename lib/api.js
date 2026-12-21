import { authClient } from "./auth-client";

export const BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://server2-n4uf.vercel.app"
).replace(/\/+$/, "");

export async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const { data } = await authClient.token();
    if (data?.token) headers.Authorization = `Bearer ${data.token}`;
  }
  const res = await fetch(BASE_URL + path, {
    method,
    headers,
    // Cross-site in production: send/store cookies (session) on every call.
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Something went wrong");
  return json;
}

export const fmtDate = (d) => {
  if (!d) return "—";
  const date = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + "T00:00:00") : new Date(d);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
export const money = (n) => `৳${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const CATEGORIES = ["Pizza", "Pitha"];

// Legacy DB values (student/teacher) are normalised to user/vendor.
export const normalizeRole = (r) => (r === "admin" ? "admin" : r === "vendor" || r === "teacher" ? "vendor" : "user");
export const isPremium = (u) => Boolean(u && (u.premium === true || u.isPremium === true));

export const STATUS_STYLES = {
  pending: "badge-warning",
  approved: "badge-success",
  accepted: "badge-info",
  rejected: "badge-error",
  cancelled: "badge-error badge-outline",
  completed: "badge-success",
};
