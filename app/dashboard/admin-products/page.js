"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, money, fmtDate, STATUS_STYLES, CATEGORIES } from "@/lib/api";

export default function AdminProductsPage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page), limit: "20" });
    if (status) qs.set("status", status);
    if (category) qs.set("category", category);
    if (search) qs.set("search", search);
    api(`/api/products/admin/all?${qs}`, { auth: true }).then(setData).catch((e) => { toast.error(e.message); setData({ items: [], total: 0, pages: 1 }); });
  }, [page, status, category, search]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const act = async (id, action) => {
    try {
      await api(`/api/products/admin/${id}/${action}`, { method: "POST", auth: true, body: {} });
      toast.success("Product " + (action === "approve" ? "approved" : "rejected"));
      load();
    } catch (e) { toast.error(e.message); }
  };

  if (!data) return <div><h2 className="text-2xl font-extrabold mb-5">All Products</h2><div className="skeleton h-64" /></div>;
  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-1">All Products</h2>
      <p className="opacity-70 text-sm mb-5">{data.total} product(s) across every status.</p>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name…" className="input input-bordered flex-1" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="select select-bordered">
          <option value="">All statuses</option><option>pending</option><option>approved</option><option>rejected</option>
        </select>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="select select-bordered">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {!data.items?.length ? <p className="opacity-70 bg-base-100 rounded-box shadow p-8 text-center">No products match.</p> : (
        <>
          <div className="overflow-x-auto bg-base-100 rounded-box shadow">
            <table className="table">
              <thead><tr><th>Product</th><th>Vendor</th><th>Category</th><th>Price</th><th>Status</th><th>Date</th><th>Review</th></tr></thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p._id}>
                    <td><div className="flex items-center gap-3"><img src={p.image} alt="" className="w-11 h-11 rounded object-cover" /><span className="font-semibold">{p.name}</span></div></td>
                    <td>{p.vendorName}<br /><span className="text-xs opacity-60">{p.vendorEmail}</span></td>
                    <td>{p.category}</td><td>{money(p.price)}</td>
                    <td><span className={`badge badge-sm capitalize ${STATUS_STYLES[p.status] || ""}`}>{p.status}</span></td>
                    <td>{fmtDate(p.createdAt)}</td>
                    <td className="flex gap-1 flex-wrap">
                      {p.status !== "approved" && <button onClick={() => act(p._id, "approve")} className="btn btn-success btn-xs">Approve</button>}
                      {p.status !== "rejected" && <button onClick={() => act(p._id, "reject")} className="btn btn-error btn-outline btn-xs">Reject</button>}
                    </td>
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
