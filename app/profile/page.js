"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Legacy route: profile now lives inside the dashboard.
export default function ProfileRedirectPage() {
  const router = useRouter();
  useEffect(() => { router.replace("/dashboard/profile"); }, [router]);
  return <div className="max-w-2xl mx-auto p-8"><div className="skeleton h-48" /></div>;
}
