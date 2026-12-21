import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Better Auth now lives on the Express server (no Next.js API route).
// Keep the deployed API as a fallback when a hosting environment omits the public env var.
const serverUrl = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://server2-n4uf.vercel.app"
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: serverUrl,
  plugins: [jwtClient()],
});
