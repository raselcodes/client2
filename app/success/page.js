"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Legacy alias: old Stripe success URLs pointed here. Forward to /payment-success.
function Redirector() {
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    const sid = params.get("session_id");
    router.replace(sid ? `/payment-success?session_id=${encodeURIComponent(sid)}` : "/payment-success");
  }, [router, params]);
  return <div className="max-w-2xl mx-auto p-8"><div className="skeleton h-64" /></div>;
}
export default function LegacySuccessPage() {
  return <Suspense fallback={<div className="skeleton h-64 max-w-2xl mx-auto" />}><Redirector /></Suspense>;
}
