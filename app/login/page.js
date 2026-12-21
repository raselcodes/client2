"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

function Form() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/dashboard";
  const [loading, setLoading] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    setLoading(true);
    const { error } = await authClient.signIn.email({ email: f.get("email"), password: f.get("password") });
    setLoading(false);
    if (error) return toast.error(error.message || "Wrong email or password");
    toast.success("Welcome back!");
    router.push(next);
  };

  const google = () => {
    // callbackURL must be an ABSOLUTE frontend URL. A relative "/dashboard"
    // is resolved by Better Auth against its baseURL (the Express API on
    // :8000) and dies there with "Cannot GET /dashboard" instead of
    // reaching this Next.js frontend. window.location.origin is correct on
    // :3000, :3001 and in production alike.
    const path = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}${path}` });
  };

  return (
    <div className="card w-full max-w-md bg-base-100 shadow-xl mx-auto my-12 border-t-4 border-primary">
      <form onSubmit={submit} className="card-body gap-3">
        <h1 className="text-3xl font-extrabold">Log in</h1>
        <p className="text-sm opacity-70">Welcome back to Pizza &amp; Pitha.</p>
        <label className="form-control"><span className="label-text mb-1">Email</span>
          <input name="email" type="email" required placeholder="you@example.com" className="input input-bordered w-full" /></label>
        <label className="form-control"><span className="label-text mb-1">Password</span>
          <input name="password" type="password" required placeholder="Your password" className="input input-bordered w-full" /></label>
        <button disabled={loading} className="btn btn-primary mt-2">{loading ? "Logging in…" : "Log in"}</button>
        <div className="divider">or</div>
        <button type="button" onClick={google} className="btn btn-outline w-full">Continue with Google</button>
        <p className="text-sm text-center mt-2">
          New here? <Link href="/register" className="link link-primary font-semibold">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
export default function LoginPage() { return <Suspense><Form /></Suspense>; }
