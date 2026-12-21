"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fmtDate, normalizeRole, isPremium } from "@/lib/api";

// Reused for All Users / All Vendors / All Customers (fixedRole = "" | "vendor" | "user").
export default function AdminUsers({ title = "All Users", fixedRole = "" }) {
  const [items, setItems] = useState(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState(fixedRole);
  const [premium, setPremium] = useState("");
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) qs.set("search", search);
    if (role) qs.set("role", role);
    if (premium) qs.set("premium", premium);
    api(`/api/admin/users?${qs}`, { auth: true })
      .then((r) => { setItems(r.items || []); setTotal(r.total || 0); setPages(r.pages || 1); })
      .catch((e) => { toast.error(e.message); setItems([]); });
  }, [page, search, role, premium]);

  useEffect(() => { setItems(null); const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const view = async (id) => {
    try {
      const r = await api(`/api/admin/users/${id}`, { auth: true });
      setSelected(r);
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-1">{title}</h2>
      <p className="opacity-70 text-sm mb-5">{items ? `${total} user(s)` : "Loading…"} — passwords and tokens are never shown.</p>

      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email…" className="input input-bordered flex-1" />
        {!fixedRole && (
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="select select-bordered">
            <option value="">All roles</option><option value="user">Customers</option><option value="vendor">Vendors</option><option value="admin">Admins</option>
          </select>
        )}
        <select value={premium} onChange={(e) => { setPremium(e.target.value); setPage(1); }} className="select select-bordered">
          <option value="">All Premium states</option><option value="true">Premium only</option><option value="false">Not Premium</option>
        </select>
      </div>

      {!items ? <div className="skeleton h-64" /> : !items.length ? (
        <p className="opacity-70 bg-base-100 rounded-box shadow p-8 text-center">No users match.</p>
      ) : (
        <>
          <div className="overflow-x-auto bg-base-100 rounded-box shadow">
            <table className="table">
              <thead><tr><th>User</th><th>Role</th><th>Premium</th><th>Registered</th><th></th></tr></thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id}>
                    <td><div className="flex items-center gap-3">
                      <img src={u.image || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(u.name || "user")}`} alt="" className="w-10 h-10 rounded-full object-cover" />
                      <div><p className="font-semibold">{u.name}</p><p className="text-xs opacity-70">{u.email}</p></div>
                    </div></td>
                    <td><span className="badge badge-outline capitalize">{normalizeRole(u.role)}</span></td>
                    <td>{isPremium(u) ? <span className="badge badge-success">Premium</span> : <span className="badge badge-ghost">—</span>}</td>
                    <td>{fmtDate(u.createdAt)}</td>
                    <td><button onClick={() => view(u.id)} className="btn btn-ghost btn-xs">Details</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="join mt-6 flex justify-center">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => setPage(n)} className={`join-item btn ${n === page ? "btn-primary" : ""}`}>{n}</button>
              ))}
            </div>
          )}
        </>
      )}

      {selected && (
        <dialog open className="modal"><div className="modal-box">
          <h3 className="font-bold text-lg mb-3">User details</h3>
          <dl className="grid gap-2 text-sm">
            <div><dt className="opacity-60">Name</dt><dd className="font-semibold">{selected.user.name}</dd></div>
            <div><dt className="opacity-60">Email</dt><dd>{selected.user.email}</dd></div>
            <div><dt className="opacity-60">Role / Premium</dt><dd><span className="badge badge-outline capitalize mr-2">{normalizeRole(selected.user.role)}</span>{isPremium(selected.user) && <span className="badge badge-success">Premium</span>}</dd></div>
            <div><dt className="opacity-60">Registered</dt><dd>{fmtDate(selected.user.createdAt)}</dd></div>
            <div><dt className="opacity-60">Products / Orders / Payments</dt><dd>{selected.products} products · {selected.orders} orders · {selected.payments} payments</dd></div>
          </dl>
          <div className="modal-action"><button onClick={() => setSelected(null)} className="btn">Close</button></div>
        </div></dialog>
      )}
    </div>
  );
}
