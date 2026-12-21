import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Better Auth now lives on the Express server (no Next.js API route).
// The browser talks to NEXT_PUBLIC_SERVER_URL for both auth and REST APIs.
const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: serverUrl,
  plugins: [jwtClient()],
});
