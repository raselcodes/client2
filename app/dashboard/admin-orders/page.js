"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fmtDate, money, STATUS_STYLES } from "@/lib/api";

const STATUSES = ["", "pending", "accepted", "cancelled", "completed"];

export default function AdminOrdersPage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page), limit: "20" });
    if (status) qs.set("status", status);
    if (search) qs.set("search", search);
    api(`/api/orders/admin/all?${qs}`, { auth: true }).then(setData).catch((e) => { toast.error(e.message); setData({ items: [], pages: 1 }); });
  }, [page, status, search]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-1">All Orders</h2>
      <p className="opacity-70 text-sm mb-5">Every marketplace order (Demo Payment).</p>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search product, customer, vendor, email…" className="input input-bordered flex-1" />
        <div className="flex gap-2 flex-wrap">
          {STATUSES.map((s) => (
            <button key={s || "all"} onClick={() => { setStatus(s); setPage(1); }} className={`btn btn-sm capitalize ${status === s ? "btn-primary" : "btn-outline"}`}>{s || "All"}</button>
          ))}
        </div>
      </div>
      {!data ? <div className="skeleton h-64" /> : !data.items?.length ? (
        <p className="opacity-70 bg-base-100 rounded-box shadow p-8 text-center">No orders match.</p>
      ) : (
        <>
          <div className="overflow-x-auto bg-base-100 rounded-box shadow">
            <table className="table">
              <thead><tr><th>Product</th><th>Customer</th><th>Vendor</th><th>Qty</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {data.items.map((o) => (
                  <tr key={o._id}>
                    <td><div className="flex items-center gap-2"><img src={o.productImage} alt="" className="w-10 h-10 rounded object-cover" />{o.productName}</div></td>
                    <td>{o.customerName}<br /><span className="text-xs opacity-60">{o.customerEmail}</span></td>
                    <td>{o.vendorName}</td><td>{o.quantity}</td><td>{money(o.totalAmount)}</td>
                    <td><span className={`badge badge-sm capitalize ${STATUS_STYLES[o.status] || ""}`}>{o.status}</span></td>
                    <td>{fmtDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.pages > 1 && (
            <div className="join mt-6 flex justify-center">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => setPage(n)} className={`join-item btn ${n === page ? "btn-primary" : ""}`}>{n}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
