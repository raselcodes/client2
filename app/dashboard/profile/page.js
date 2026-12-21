"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { api, normalizeRole, isPremium } from "@/lib/api";
import { uploadImage } from "@/lib/images";

export default function ProfileSettingsPage() {
  const { data, refetch } = authClient.useSession();
  const u = data?.user;
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photo, setPhoto] = useState("");

  if (!u) return null;

  const save = async (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    setBusy(true);
    const { error } = await authClient.updateUser({ name: f.get("name"), ...(photo || f.get("image") ? { image: photo || f.get("image") } : {}) });
    setBusy(false);
    if (error) toast.error(error.message || "Update failed");
    else { toast.success("Profile updated"); refetch?.(); }
  };

  const handleFile = async (ev) => {
    const file = ev.currentTarget.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPhoto(url);
      toast.success("Photo uploaded — click Save to apply");
    } catch (e) { toast.error(e.message); } finally {
      setUploading(false);
      ev.currentTarget.value = "";
    }
  };

  const switchRole = async (role) => {
    setBusy(true);
    try {
      await api("/api/users/me/set-role", { method: "POST", auth: true, body: { role } });
      toast.success(role === "vendor" ? "You are now a Vendor account" : "You are now a customer account");
      refetch?.();
      setTimeout(() => window.location.reload(), 400);
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const role = normalizeRole(u.role);
  return (
    <div className="grid gap-6 lg:grid-cols-2 max-w-4xl">
      <form onSubmit={save} className="card bg-base-100 shadow">
        <div className="card-body gap-3">
          <h2 className="text-xl font-extrabold">Profile Settings</h2>
          <div className="flex items-center gap-4">
            <img src={photo || u.image || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(u.name || "user")}`} alt={u.name} className="w-24 h-24 rounded-full object-cover ring ring-primary" />
            <div>
              <p className="font-bold">{u.name}</p>
              <p className="opacity-70 text-sm break-all">{u.email}</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                <span className="badge badge-primary capitalize">{role}</span>
                {role === "vendor" && <span className={`badge ${isPremium(u) ? "badge-success" : "badge-warning"}`}>{isPremium(u) ? "Premium" : "Not Premium"}</span>}
              </div>
            </div>
          </div>
          <label className="grid gap-1"><span className="text-sm font-medium">Name</span>
            <input name="name" required defaultValue={u.name} className="input input-bordered w-full" /></label>
          <label className="grid gap-1"><span className="text-sm font-medium">Profile image URL</span>
            <input name="image" type="url" defaultValue={u.image || ""} placeholder="https://…" className="input input-bordered w-full" /></label>
          <label className="grid gap-1"><span className="text-sm font-medium">…or upload a new photo (ImgBB)</span>
            <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleFile} className="file-input file-input-bordered w-full" disabled={uploading} /></label>
          {uploading && <p className="text-sm opacity-70">Uploading…</p>}
          <button disabled={busy || uploading} className="btn btn-primary">{busy ? "Saving…" : "Save profile"}</button>
        </div>
      </form>

      <div className="card bg-base-100 shadow">
        <div className="card-body gap-3">
          <h2 className="text-xl font-extrabold">Account type</h2>
          <p className="text-sm opacity-80">
            {role === "vendor"
              ? "Vendor accounts sell Pizza & Pitha. Premium (one-time) is required to add products."
              : role === "admin"
              ? "Admin account — managed manually in MongoDB, role cannot be changed here."
              : "Customer accounts order food. Switch to a vendor account to start selling."}
          </p>
          {role === "user" && <button disabled={busy} onClick={() => switchRole("vendor")} className="btn btn-primary">Switch to Vendor account</button>}
          {role === "vendor" && <button disabled={busy} onClick={() => switchRole("user")} className="btn btn-outline">Switch to Customer account</button>}
          {role === "admin" && <p className="text-xs opacity-60">Promote/demote admins only via MongoDB (see PROJECT_CONTEXT.md).</p>}
          <div className="divider" />
          <p className="text-sm opacity-70">Role and Premium status are always verified on the server — they cannot be edited from the browser.</p>
        </div>
      </div>
    </div>
  );
}
