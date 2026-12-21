"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fmtDate, money, STATUS_STYLES } from "@/lib/api";

export default function ProductApprovalsPage() {
  const [list, setList] = useState(null);
  const [view, setView] = useState(null);
  const load = () => api("/api/products/admin/pending", { auth: true }).then(setList).catch((e) => { toast.error(e.message); setList([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (id, action) => {
    try {
      await api(`/api/products/admin/${id}/${action}`, { method: "POST", auth: true, body: {} });
      toast.success(action === "approve" ? "Product approved — now live in the marketplace" : "Product rejected");
      setView(null); load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-1">Product Approvals</h2>
      <p className="opacity-70 text-sm mb-5">New vendor products wait here. Nothing goes public before you approve it.</p>
      {!list ? <div className="skeleton h-64" /> : !list.length ? (
        <p className="opacity-70 bg-base-100 rounded-box shadow p-8 text-center">🎉 No pending products. Everything is reviewed.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((p) => (
            <div key={p._id} className="card bg-base-100 shadow">
              <figure><img src={p.image} alt={p.name} className="h-44 w-full object-cover" /></figure>
              <div className="card-body">
                <div className="flex justify-between gap-2">
                  <h3 className="card-title">{p.name}</h3>
                  <span className={`badge capitalize ${STATUS_STYLES[p.status] || ""}`}>{p.status}</span>
                </div>
                <p className="text-sm opacity-70 line-clamp-2">{p.description}</p>
                <p className="text-sm">Vendor: <b>{p.vendorName}</b> ({p.vendorEmail}) · {p.category} · <b className="text-primary">{money(p.price)}</b></p>
                <p className="text-xs opacity-60">Submitted {fmtDate(p.createdAt)}</p>
                <div className="card-actions mt-2">
                  <button onClick={() => setView(p)} className="btn btn-ghost btn-sm">View details</button>
                  <button onClick={() => act(p._id, "approve")} className="btn btn-success btn-sm">Approve</button>
                  <button onClick={() => act(p._id, "reject")} className="btn btn-error btn-outline btn-sm">Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {view && (
        <dialog open className="modal"><div className="modal-box max-w-lg">
          <img src={view.image} alt={view.name} className="w-full h-56 object-cover rounded-box mb-4" />
          <h3 className="font-bold text-xl">{view.name}</h3>
          <p className="text-sm opacity-80 mt-2 whitespace-pre-line">{view.description}</p>
          <dl className="grid grid-cols-2 gap-2 text-sm mt-4">
            <div><dt className="opacity-60">Vendor</dt><dd>{view.vendorName}<br />{view.vendorEmail}</dd></div>
            <div><dt className="opacity-60">Price / Category</dt><dd>{money(view.price)} · {view.category}</dd></div>
            <div><dt className="opacity-60">Status</dt><dd className="capitalize">{view.status}</dd></div>
            <div><dt className="opacity-60">Submitted</dt><dd>{fmtDate(view.createdAt)}</dd></div>
          </dl>
          <div className="modal-action">
            <button onClick={() => setView(null)} className="btn btn-ghost">Close</button>
            <button onClick={() => act(view._id, "reject")} className="btn btn-error btn-outline">Reject</button>
            <button onClick={() => act(view._id, "approve")} className="btn btn-success">Approve product</button>
          </div>
        </div></dialog>
      )}
    </div>
  );
}
