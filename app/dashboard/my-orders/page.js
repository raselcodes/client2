"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fmtDate, money, STATUS_STYLES } from "@/lib/api";

export default function MyOrdersPage() {
  const [list, setList] = useState(null);
  const [cancelId, setCancelId] = useState(null);
  const load = () => api("/api/orders/mine", { auth: true }).then(setList).catch((e) => { toast.error(e.message); setList([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cancel = async () => {
    try {
      await api(`/api/orders/${cancelId}/cancel`, { method: "POST", auth: true, body: {} });
      toast.success("Order cancelled");
      setCancelId(null);
      load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-1">My Orders</h2>
      <p className="opacity-70 text-sm mb-5">Orders use Demo Payment. Status updates from the vendor appear here after refresh.</p>
      {!list ? <div className="skeleton h-64" /> : !list.length ? (
        <div className="card bg-base-100 shadow"><div className="card-body text-center items-center">
          <p className="font-bold">No orders yet</p>
          <Link href="/browse" className="btn btn-primary mt-2">Browse Pizza &amp; Pitha</Link>
        </div></div>
      ) : (
        <div className="grid gap-4">
          {list.map((o) => (
            <div key={o._id} className="card card-side bg-base-100 shadow flex-col sm:flex-row overflow-hidden">
              <img src={o.productImage} alt={o.productName} className="sm:w-44 h-40 sm:h-auto object-cover" />
              <div className="card-body">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="card-title">{o.productName}</h3>
                  <span className={`badge capitalize ${STATUS_STYLES[o.status] || ""}`}>{o.status}</span>
                </div>
                <p className="text-sm opacity-70">Vendor: {o.vendorName} · Qty {o.quantity} · {fmtDate(o.createdAt)}</p>
                <p className="font-bold text-primary">{money(o.totalAmount)}</p>
                <div className="card-actions mt-auto">
                  {o.status === "pending" && <button onClick={() => setCancelId(o._id)} className="btn btn-error btn-outline btn-sm">Cancel order</button>}
                  <Link href={`/products/${o.productId}`} className="btn btn-ghost btn-sm">View product</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {cancelId && (
        <dialog open className="modal"><div className="modal-box">
          <h3 className="font-bold text-lg">Cancel this order?</h3>
          <p className="py-3 text-sm opacity-80">The vendor will see it as cancelled right away. This cannot be undone.</p>
          <div className="modal-action">
            <button onClick={() => setCancelId(null)} className="btn">Keep order</button>
            <button onClick={cancel} className="btn btn-error">Yes, cancel</button>
          </div>
        </div></dialog>
      )}
    </div>
  );
}
