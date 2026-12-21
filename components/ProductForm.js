"use client";
import { useState } from "react";
import { uploadImage } from "@/lib/images";
import { CATEGORIES } from "@/lib/api";

export default function ProductForm({ initial = {}, onSubmit, loading, label = "Save product" }) {
  const [image, setImage] = useState(initial.image || "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleFile = async (ev) => {
    const file = ev.currentTarget.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      setImage(await uploadImage(file));
    } catch (e) {
      setUploadError(e.message || "Image upload failed");
    } finally {
      setUploading(false);
      ev.currentTarget.value = "";
    }
  };

  const handle = (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    onSubmit({ name: f.name, description: f.description, price: f.price, category: f.category, image });
  };

  const f = "input input-bordered w-full";
  return (
    <form onSubmit={handle} className="grid gap-3">
      <input name="name" required minLength={3} defaultValue={initial.name} placeholder="Product name" className={f} />
      <textarea name="description" required minLength={10} defaultValue={initial.description} placeholder="Description (min 10 characters)" className="textarea textarea-bordered w-full h-28" />
      <div className="grid sm:grid-cols-2 gap-3">
        <input name="price" required type="number" min="1" step="0.01" defaultValue={initial.price} placeholder="Price (৳)" className={f} />
        <select name="category" required defaultValue={initial.category || ""} className="select select-bordered w-full">
          <option value="" disabled>Category</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <label className="grid gap-2">
        <span className="font-medium">Product image (JPG, PNG, GIF or WEBP; max 5 MB)</span>
        <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleFile} className="file-input file-input-bordered w-full" disabled={uploading || loading} />
      </label>
      {uploading && <p className="text-sm opacity-70">Uploading image…</p>}
      {uploadError && <p role="alert" className="text-sm text-error">{uploadError}</p>}
      {image && (
        <div className="relative">
          <img src={image} alt="Product preview" className="max-h-56 w-full rounded-box object-cover" />
          <button type="button" onClick={() => setImage("")} className="btn btn-xs btn-error absolute top-2 right-2">Remove</button>
        </div>
      )}
      <input type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="…or paste image URL" className={f} />
      <button disabled={loading || uploading || !image} className="btn btn-primary">
        {uploading ? "Uploading image…" : loading ? "Saving…" : label}
      </button>
      {!image && <p className="text-xs opacity-60">An image is required before you can save.</p>}
    </form>
  );
}
