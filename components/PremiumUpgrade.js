"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { api, isPremium as checkPremium, normalizeRole, fmtDate, money } from "@/lib/api";
import { createCheckoutSession } from "@/lib/payment";

export default function PremiumUpgrade() {
  const { data } = authClient.useSession();
  const user = data?.user;
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [canceled, setCanceled] = useState(false);
  const [history, setHistory] = useState(null);

  useEffect(() => {
    setCanceled(new URLSearchParams(window.location.search).get("canceled") === "1");
    if (user) {
      api("/api/stripe/payments", { auth: true }).then(setHistory).catch(() => setHistory([]));
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const startCheckout = async () => {
    if (!user) return router.push("/login?next=/dashboard/premium");
    setLoading(true);
    try {
      const session = await createCheckoutSession();
      window.location.assign(session.url);
    } catch (e) {
      toast.error(e.message || "Could not start checkout");
      setLoading(false);
    }
  };

  const premium = checkPremium(user);
  const role = normalizeRole(user?.role);

  return (
    <section className="max-w-3xl mx-auto">
      <div className="card shadow-xl overflow-hidden">
        <div className="brand-gradient text-white card-body items-center text-center py-10">
          <span className="badge badge-neutral">👑 Vendor Premium — one-time payment</span>
          <h1 className="text-4xl font-extrabold mt-3">Unlock product creation</h1>
          <p className="max-w-xl opacity-95">
            Premium is a lifetime, one-time payment (not a subscription). Once paid, you can add unlimited Pizza &amp; Pitha products — each still needs admin approval before it appears in the marketplace.
          </p>
        </div>
        <div className="card-body items-center text-center bg-base-100">
          {canceled && <div className="alert alert-info w-full"><span>Checkout was canceled. You have not been charged.</span></div>}
          {!user && (
            <>
              <p className="opacity-80">Log in with your vendor account to continue.</p>
              <button onClick={startCheckout} className="btn btn-primary mt-3">Log in to upgrade</button>
            </>
          )}
          {user && role === "admin" && <div className="alert alert-info w-full"><span>Admin accounts do not need Premium.</span></div>}
          {user && role !== "admin" && premium ? (
            <div className="w-full grid gap-3">
              <div className="alert alert-success"><span>🎉 Premium is active on this account. You can create products now.</span></div>
              <Link href="/dashboard/add-product" className="btn btn-primary">Add a product</Link>
            </div>
          ) : user && role !== "admin" ? (
            <>
              {role === "user" && (
                <div className="alert alert-warning w-full text-left">
                  <span>Your account is a customer account. Premium product creation is for vendor accounts — you can switch to a vendor account in Profile Settings.</span>
                </div>
              )}
              <ul className="text-left text-sm space-y-1.5 opacity-80 list-disc pl-5">
                <li>Add &amp; manage unlimited Pizza / Pitha products</li>
                <li>Receive incoming orders in your vendor dashboard</li>
                <li>One-time payment via secure Stripe Checkout — your email is filled in automatically</li>
              </ul>
              <button className="btn btn-primary btn-lg mt-4" disabled={loading} onClick={startCheckout}>
                {loading ? "Connecting to Stripe…" : "Continue to secure checkout"}
              </button>
              <p className="text-xs opacity-60">Payment is verified by our Express backend after checkout. No subscription, no recurring charges.</p>
            </>
          ) : null}
        </div>
      </div>

      {user && (
        <div className="card bg-base-100 shadow mt-6">
          <div className="card-body">
            <h2 className="font-bold text-lg">Your Premium payment history</h2>
            {!history ? <div className="skeleton h-24" /> : !history.length ? (
              <p className="opacity-70 text-sm">No Premium payments yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="table table-sm">
                  <thead><tr><th>Date</th><th>Amount</th><th>Status</th><th>Stripe session</th></tr></thead>
                  <tbody>
                    {history.map((p) => (
                      <tr key={p._id}>
                        <td>{fmtDate(p.createdAt)}</td>
                        <td>{p.amount != null ? `${money(p.amount / 100)} ${String(p.currency || "").toUpperCase()}` : "—"}</td>
                        <td><span className="badge badge-success badge-sm">{p.status}</span></td>
                        <td className="text-xs break-all">{p.sessionId}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
