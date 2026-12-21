"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/images";
import { api } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("user");
  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef(null);

  const handleFile = async (ev) => {
    const file = ev.currentTarget.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setUploadError("Please choose a JPG, PNG, GIF or WEBP image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be 5 MB or smaller");
      return;
    }
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    setUploadError("");
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
      toast.success("Profile photo uploaded");
    } catch (e) {
      setUploadError(e.message || "Image upload failed");
      setPreview("");
    } finally {
      setUploading(false);
      ev.currentTarget.value = "";
    }
  };

  const removeImage = () => { setImageUrl(""); setPreview(""); setUploadError(""); };

  const submit = async (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    if (f.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (!/[A-Z]/.test(f.password)) return toast.error("Password needs at least one uppercase letter");
    if (!/[a-z]/.test(f.password)) return toast.error("Password needs at least one lowercase letter");
    if (uploading) return toast.error("Please wait for the photo upload to finish");

    setLoading(true);
    try {
      // Role/provider fields are NOT accepted by Better Auth signup (input:false).
      // We choose user/vendor here, then apply it safely via the Express backend.
      const { error } = await authClient.signUp.email({
        name: f.name,
        email: f.email,
        password: f.password,
        ...(imageUrl ? { image: imageUrl } : {}),
      });
      if (error) throw new Error(error.message || "Could not register");

      if (role === "vendor") {
        try {
          await api("/api/users/me/set-role", { method: "POST", auth: true, body: { role: "vendor" } });
        } catch (e) {
          toast.error(`Account created, but vendor setup failed: ${e.message}. You can switch in Profile Settings.`);
        }
      }
      toast.success("Account created. Welcome to Pizza & Pitha!");
      router.push(role === "vendor" ? "/dashboard/premium" : "/dashboard");
    } catch (e) {
      toast.error(e.message);
    } finally { setLoading(false); }
  };

  const google = () => {
    // Absolute frontend URL required — a relative "/dashboard" resolves
    // against the Express API origin (:8000) and 404s there. See login page.
    authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}/dashboard` });
  };

  return (
    <div className="card w-full max-w-md bg-base-100 shadow-xl mx-auto my-12 border-t-4 border-primary">
      <form onSubmit={submit} className="card-body gap-3">
        <h1 className="text-3xl font-extrabold">Create account</h1>
        <p className="text-sm opacity-70">Join as a food lover or sell your Pizza &amp; Pitha as a vendor.</p>

        <div className="grid grid-cols-2 gap-3">
          {[
            ["user", "🍕 Food Lover", "Order Pizza & Pitha"],
            ["vendor", "👨‍🍳 Vendor", "Sell your food (Premium to add products)"],
          ].map(([value, title, sub]) => (
            <button
              type="button" key={value} onClick={() => setRole(value)}
              className={`btn h-auto py-3 flex-col gap-0 ${role === value ? "btn-primary" : "btn-outline"}`}
            >
              <span className="font-bold">{title}</span>
              <span className="text-[11px] font-normal opacity-80 normal-case">{sub}</span>
            </button>
          ))}
        </div>

        <input name="name" required placeholder="Full name" className="input input-bordered w-full" />
        <input name="email" type="email" required placeholder="Email" className="input input-bordered w-full" />

        <label className="grid gap-2">
          <span className="font-medium text-sm">Profile photo (optional, JPG/PNG/GIF/WEBP, max 5 MB)</span>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleFile} className="file-input file-input-bordered w-full" disabled={uploading || loading} />
        </label>
        {uploading && <p className="text-sm opacity-70">Uploading photo…</p>}
        {uploadError && <p role="alert" className="text-sm text-error">{uploadError}</p>}
        {preview && (
          <div className="flex items-center gap-3">
            <img src={imageUrl || preview} alt="Profile preview" className="w-20 h-20 rounded-full object-cover ring ring-primary" />
            <div className="flex flex-col gap-1">
              <span className="text-xs opacity-70">{uploading ? "Uploading…" : imageUrl ? "Photo ready ✓" : "Preview"}</span>
              <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-xs btn-outline">Change photo</button>
              <button type="button" onClick={removeImage} className="btn btn-xs btn-error btn-outline">Remove photo</button>
            </div>
          </div>
        )}

        <input name="password" type="password" required placeholder="Password (6+ chars, upper + lower)" className="input input-bordered w-full" />
        <button disabled={loading || uploading} className="btn btn-primary mt-1">
          {loading ? "Creating…" : uploading ? "Uploading photo…" : role === "vendor" ? "Create vendor account" : "Create account"}
        </button>
        <div className="divider">or</div>
        <button type="button" onClick={google} className="btn btn-outline w-full">Continue with Google</button>
        <p className="text-xs opacity-60 text-center">Google sign-up creates a customer account. Vendors can switch in Profile Settings.</p>
        <p className="text-sm text-center">Already have an account? <Link href="/login" className="link link-primary font-semibold">Log in</Link></p>
      </form>
    </div>
  );
}
