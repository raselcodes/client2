"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fmtDate, money } from "@/lib/api";

export default function AdminPaymentsPage() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  useEffect(() => {
    api(`/api/admin/payments?page=${page}&limit=20`, { auth: true }).then(setData).catch((e) => { toast.error(e.message); setData({ items: [], pages: 1 }); });
  }, [page]);

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-1">Payment Records</h2>
      <p className="opacity-70 text-sm mb-5">
        Vendor Premium one-time Stripe payments, verified by the backend after checkout. Admins can inspect records but cannot activate Premium without a verified payment.
      </p>
      {!data ? <div className="skeleton h-64" /> : !data.items?.length ? (
        <p className="opacity-70 bg-base-100 rounded-box shadow p-8 text-center">No Premium payments recorded yet.</p>
      ) : (
        <>
          <div className="overflow-x-auto bg-base-100 rounded-box shadow">
            <table className="table">
              <thead><tr><th>Vendor</th><th>Amount</th><th>Status</th><th>Premium</th><th>Stripe session</th><th>Payment intent</th><th>Date</th></tr></thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p._id}>
                    <td>{p.userEmail}<br /><span className="text-xs opacity-60">{p.userId}</span></td>
                    <td>{p.amount != null ? `${money(p.amount / 100)} ${String(p.currency || "").toUpperCase()}` : "—"}</td>
                    <td><span className="badge badge-success badge-sm">{p.status}</span></td>
                    <td>{p.premiumActivated ? <span className="badge badge-primary badge-sm">Activated</span> : "—"}</td>
                    <td className="text-xs break-all max-w-[180px]">{p.sessionId}</td>
                    <td className="text-xs break-all max-w-[180px]">{p.paymentIntentId || "—"}</td>
                    <td>{fmtDate(p.verifiedAt || p.createdAt)}</td>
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
