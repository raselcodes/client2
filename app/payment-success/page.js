"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { verifyPayment } from "@/lib/payment";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const { refetch } = authClient.useSession();
  const [state, setState] = useState(sessionId ? "verifying" : "error");
  const [error, setError] = useState(sessionId ? "" : "Missing Checkout Session ID. Please return from Stripe checkout again.");

  const run = async () => {
    if (!sessionId) return;
    setState("verifying");
    setError("");
    try {
      const result = await verifyPayment(sessionId);
      if (result?.success || result?.premium) {
        setState("done");
        // Refresh the Better Auth session so the dashboard shows Premium immediately (no re-login).
        try { await refetch?.(); } catch {}
        toast.success("Premium activated!");
      } else {
        throw new Error("Payment could not be verified yet.");
      }
    } catch (e) {
      setState("error");
      setError(e.message || "Could not verify the payment yet. You can safely retry.");
    }
  };

  useEffect(() => { run(); }, [sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="max-w-2xl mx-auto px-6 py-16">
      <div className="card bg-base-100 shadow-xl border-t-4 border-primary">
        <div className="card-body items-center text-center gap-3">
          {state === "verifying" && (
            <>
              <span className="loading loading-spinner loading-lg text-primary" />
              <h1 className="text-3xl font-extrabold">Verifying your payment…</h1>
              <p className="opacity-80">Our Express backend is checking the Stripe session directly. Please wait a moment.</p>
            </>
          )}
          {state === "done" && (
            <>
              <span className="text-6xl">👑</span>
              <h1 className="text-3xl font-extrabold text-success">Premium activated!</h1>
              <p className="opacity-85">
                Payment verified on the server. Your vendor account is now Premium — you can add Pizza &amp; Pitha products right away. No need to log out.
              </p>
              <div className="flex gap-3 flex-wrap justify-center mt-3">
                <Link href="/dashboard/add-product" className="btn btn-primary">Add a product</Link>
                <Link href="/dashboard" className="btn btn-outline">Go to Vendor Dashboard</Link>
              </div>
            </>
          )}
          {state === "error" && (
            <>
              <span className="text-5xl">⚠️</span>
              <h1 className="text-2xl font-extrabold">Payment not verified yet</h1>
              <p className="opacity-85">{error}</p>
              <p className="text-xs opacity-60">Premium is only activated after successful server-side Stripe verification — retries are safe and never charge you twice.</p>
              <div className="flex gap-3 flex-wrap justify-center mt-3">
                <button onClick={run} className="btn btn-primary">Retry verification</button>
                <Link href="/dashboard/premium" className="btn btn-outline">Back to Premium</Link>
              </div>
            </>
          )}
          <p className="text-[11px] opacity-50 break-all mt-4">Session: {sessionId || "—"}</p>
        </div>
      </div>
    </section>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="max-w-2xl mx-auto p-8"><div className="skeleton h-64" /></div>}><SuccessInner /></Suspense>;
}
