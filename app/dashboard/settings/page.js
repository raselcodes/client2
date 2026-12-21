"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import ThemeToggle, { applyTheme } from "@/components/ThemeToggle";

export default function AdminSettingsPage() {
  const { data } = authClient.useSession();
  const [dark, setDark] = useState(false);

  const setTheme = (t) => { applyTheme(t); setDark(t === "spice-dark"); toast.success("Theme updated"); };

  return (
    <div className="grid gap-6 max-w-3xl">
      <h2 className="text-2xl font-extrabold">Settings</h2>
      <div className="card bg-base-100 shadow"><div className="card-body gap-3">
        <h3 className="font-bold">Admin account</h3>
        <p className="text-sm opacity-80">{data?.user?.name} ({data?.user?.email}) — role: <span className="badge badge-primary capitalize">{data?.user?.role}</span></p>
        <p className="text-xs opacity-60">Admins are promoted manually in MongoDB (see PROJECT_CONTEXT.md). Admin registration is never available from the signup form.</p>
      </div></div>

      <div className="card bg-base-100 shadow"><div className="card-body gap-3">
        <h3 className="font-bold">Appearance</h3>
        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={() => setTheme("spice")} className="btn btn-outline btn-sm">☀️ Light (Orange Gold)</button>
          <button onClick={() => setTheme("spice-dark")} className="btn btn-outline btn-sm">🌙 Dark (Orange Gold)</button>
          <ThemeToggle />
        </div>
        <p className="text-xs opacity-60">Your choice is saved in this browser and applies across the whole marketplace.</p>
      </div></div>

      <div className="card bg-base-100 shadow"><div className="card-body gap-3">
        <h3 className="font-bold">Marketplace rules</h3>
        <ul className="text-sm opacity-80 list-disc pl-5 space-y-1">
          <li>Only approved Pizza &amp; Pitha products appear publicly.</li>
          <li>Vendors need one-time Premium to add products (verified via Stripe on the Express backend after checkout).</li>
          <li>Food orders use Demo Payment — no real money is taken for orders.</li>
        </ul>
        <div className="flex gap-2 flex-wrap">
          <Link href="/dashboard/admin-approvals" className="btn btn-primary btn-sm">Review pending products</Link>
          <Link href="/dashboard/payments" className="btn btn-outline btn-sm">Payment records</Link>
        </div>
      </div></div>
    </div>
  );
}
