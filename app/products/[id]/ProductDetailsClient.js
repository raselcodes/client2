"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api, fmtDate, money } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

// Receives the already-resolved `id` from the Server Component wrapper
// (app/products/[id]/page.js). Params are async in Next.js 15+/16, so they
// are unwrapped exactly once on the server (await params) — never nested.
export default function ProductDetailsClient({ id }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/api/products/${id}`).then(setP).catch((e) => { toast.error(e.message); setP(false); });
  }, [id]);

  const order = async () => {
    if (!session) {
      toast.error("Please log in to place an order");
      return router.push(`/login?next=${encodeURIComponent(`/products/${id}`)}`);
    }
    setBusy(true);
    try {
      await api("/api/orders", { method: "POST", auth: true, body: { productId: id, quantity: qty } });
      toast.success("Order placed! (Demo Payment — pay the vendor on delivery)");
      router.push("/dashboard/my-orders");
    } catch (e) {
      toast.error(e.message);
    } finally { setBusy(false); }
  };

  if (p === null) return <div className="max-w-4xl mx-auto p-6"><div className="skeleton h-96" /></div>;
  if (p === false) return <p className="text-center p-12">This product could not be found. <Link className="link link-primary" href="/browse">Browse food</Link></p>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <img src={p.image} alt={p.name} className="w-full h-72 md:h-96 object-cover rounded-box shadow" />
      <div className="flex flex-wrap gap-2 mt-6">
        <span className="badge badge-primary">{p.category}</span>
        <span className="badge badge-success">Approved</span>
      </div>
      <h1 className="text-3xl md:text-4xl font-extrabold mt-3">{p.name}</h1>
      <p className="mt-2 opacity-70">
        By {p.vendorName || "Vendor"} · Added {fmtDate(p.createdAt)}
      </p>
      <p className="mt-6 leading-relaxed whitespace-pre-line">{p.description}</p>

      <div className="card bg-base-100 shadow mt-8">
        <div className="card-body">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <p className="text-sm opacity-70">Price</p>
              <p className="text-3xl font-extrabold text-primary">{money(p.price)}</p>
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Quantity</span></label>
              <div className="join">
                <button className="btn join-item" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span className="btn join-item btn-ghost pointer-events-none">{qty}</span>
                <button className="btn join-item" onClick={() => setQty(Math.min(99, qty + 1))}>+</button>
              </div>
            </div>
            <div>
              <p className="text-sm opacity-70">Total</p>
              <p className="text-xl font-bold">{money(p.price * qty)}</p>
            </div>
            <button onClick={order} disabled={busy} className="btn btn-primary btn-lg ml-auto">
              {busy ? "Placing order…" : "Order Now"}
            </button>
          </div>
          <p className="text-xs opacity-70 mt-3">
            Demo Payment: no real online payment is taken for food orders. The total is calculated on the server from the vendor&apos;s price.
          </p>
        </div>
      </div>
    </div>
  );
}
