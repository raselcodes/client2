import { api } from "./api";

// One-time Premium payment. Checkout + verification happen on the Express backend.
export function createCheckoutSession() {
  return api("/api/stripe/create-checkout-session", { method: "POST", body: {}, auth: true });
}

export function verifyPayment(sessionId) {
  return api("/api/stripe/verify-payment", { method: "POST", body: { sessionId }, auth: true });
}
