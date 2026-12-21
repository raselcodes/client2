"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, money, STATUS_STYLES, isPremium } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import ProductForm from "@/components/ProductForm";

export default function MyProductsPage() {
  const { data } = authClient.useSession();
  const [list, setList] = useState(null);
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);
  const load = () => api("/api/products/mine", { auth: true }).then(setList).catch((e) => { toast.error(e.message); setList([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (d) => {
    setSaving(true);
    try {
      const r = await api(`/api/products/${edit._id}`, { method: "PUT", auth: true, body: d });
      toast.success(r.status === "pending" ? "Updated — sent for re-approval" : "Product updated");
      setEdit(null); load();
    } catch (e) { toast.error(e.message); } finally { setSaving(false); }
  };
  const remove = async () => {
    try {
      await api(`/api/products/${del._id}`, { method: "DELETE", auth: true });
      toast.success("Product deleted"); setDel(null); load();
    } catch (e) { toast.error(e.message); }
  };

  const premium = isPremium(data?.user);
  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h2 className="text-2xl font-extrabold">My Products</h2>
          <p className="opacity-70 text-sm">New and edited products stay pending until an admin approves them.</p>
        </div>
        <Link href="/dashboard/add-product" className="btn btn-primary btn-sm">+ Add Product</Link>
      </div>

      {!premium && (
        <div className="alert alert-warning mb-5">
          <span>Premium is required to add products.</span>
          <Link href="/dashboard/premium" className="btn btn-sm btn-primary ml-auto">Upgrade to Premium</Link>
        </div>
      )}

      {!list ? <div className="skeleton h-64" /> : !list.length ? (
        <div className="card bg-base-100 shadow"><div className="card-body items-center text-center">
          <p className="font-bold">No products yet</p>
          <Link href="/dashboard/add-product" className="btn btn-primary mt-2">Add your first Pizza or Pitha</Link>
        </div></div>
      ) : (
        <div className="overflow-x-auto bg-base-100 rounded-box shadow">
          <table className="table">
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td><div className="flex items-center gap-3"><img src={p.image} alt="" className="w-12 h-12 rounded object-cover" /><span className="font-semibold">{p.name}</span></div></td>
                  <td>{p.category}</td><td>{money(p.price)}</td>
                  <td><span className={`badge badge-sm capitalize ${STATUS_STYLES[p.status] || ""}`}>{p.status}</span></td>
                  <td className="flex gap-2 flex-wrap">
                    <button onClick={() => setEdit(p)} className="btn btn-primary btn-xs">Edit</button>
                    <button onClick={() => setDel(p)} className="btn btn-error btn-outline btn-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {edit && (
        <dialog open className="modal"><div className="modal-box max-w-xl">
          <h3 className="font-bold text-lg mb-4">Edit “{edit.name}”</h3>
          <p className="text-xs opacity-70 mb-3">Saving changes to an approved product sends it back for admin re-approval.</p>
          <ProductForm initial={edit} onSubmit={save} loading={saving} label="Save changes" />
          <button onClick={() => setEdit(null)} className="btn btn-ghost w-full mt-2">Cancel</button>
        </div></dialog>
      )}
      {del && (
        <dialog open className="modal"><div className="modal-box">
          <h3 className="font-bold text-lg">Delete “{del.name}”?</h3>
          <p className="py-3 text-sm opacity-80">This removes the product from the marketplace.</p>
          <div className="modal-action">
            <button onClick={() => setDel(null)} className="btn">Keep it</button>
            <button onClick={remove} className="btn btn-error">Delete</button>
          </div>
        </div></dialog>
      )}
    </div>
  );
}
