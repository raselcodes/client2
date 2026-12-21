import { authClient } from "./auth-client";
import { BASE_URL } from "./api";

/**
 * Uploads through the Express server -> ImgBB.
 * The ImgBB API key only exists on the server and is never sent here.
 * Works before signup too (server allows anonymous profile-photo uploads).
 */
export async function uploadImage(file) {
  const headers = {};
  try {
    const { data } = await authClient.token();
    if (data?.token) headers.Authorization = `Bearer ${data.token}`;
  } catch {
    /* not logged in yet (signup) — the endpoint allows anonymous uploads */
  }
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch(`${BASE_URL}/api/images/upload`, { method: "POST", headers, credentials: "include", body: formData });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Image upload failed");
  return result.url;
}
