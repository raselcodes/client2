"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fmtDate, money, STATUS_STYLES } from "@/lib/api";

const FILTERS = ["", "pending", "accepted", "cancelled", "completed"];

export default function IncomingOrdersPage() {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState("");
  const load = () =>
    api(`/api/orders/incoming${filter ? `?status=${filter}` : ""}`, { auth: true })
      .then(setList).catch((e) => { toast.error(e.message); setList([]); });
  useEffect(() => { load(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (id, action) => {
    try {
      await api(`/api/orders/${id}/${action}`, { method: "POST", auth: true, body: {} });
      toast.success(`Order ${action === "vendor-cancel" ? "cancelled" : action}`);
      load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-1">Incoming Orders</h2>
      <p className="opacity-70 text-sm mb-4">Orders customers placed for your products. Accepting updates the customer&apos;s dashboard instantly (on refresh).</p>
      <div className="flex gap-2 flex-wrap mb-5">
        {FILTERS.map((f) => (
          <button key={f || "all"} onClick={() => setFilter(f)} className={`btn btn-sm capitalize ${filter === f ? "btn-primary" : "btn-outline"}`}>
            {f || "All"}
          </button>
        ))}
      </div>
      {!list ? <div className="skeleton h-64" /> : !list.length ? (
        <p className="opacity-70 bg-base-100 rounded-box shadow p-8 text-center">No incoming orders{filter ? ` with status “${filter}”` : ""} yet.</p>
      ) : (
        <div className="grid gap-4">
          {list.map((o) => (
            <div key={o._id} className="card card-side bg-base-100 shadow flex-col sm:flex-row overflow-hidden">
              <img src={o.productImage} alt={o.productName} className="sm:w-36 h-36 sm:h-auto object-cover" />
              <div className="card-body">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="card-title">{o.productName}</h3>
                  <span className={`badge capitalize ${STATUS_STYLES[o.status] || ""}`}>{o.status}</span>
                </div>
                <p className="text-sm opacity-80">
                  Customer: <b>{o.customerName}</b> ({o.customerEmail}) · Qty {o.quantity} · {fmtDate(o.createdAt)}
                </p>
                <p className="font-bold text-primary">{money(o.totalAmount)}</p>
                <div className="card-actions mt-auto flex-wrap">
                  {o.status === "pending" && (
                    <>
                      <button onClick={() => act(o._id, "accept")} className="btn btn-success btn-sm">Accept</button>
                      <button onClick={() => act(o._id, "vendor-cancel")} className="btn btn-error btn-outline btn-sm">Cancel order</button>
                    </>
                  )}
                  {o.status === "accepted" && (
                    <>
                      <button onClick={() => act(o._id, "complete")} className="btn btn-primary btn-sm">Mark completed</button>
                      <button onClick={() => act(o._id, "vendor-cancel")} className="btn btn-error btn-outline btn-sm">Cancel order</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
