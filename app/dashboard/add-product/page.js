"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { isPremium } from "@/lib/api";
import ProductForm from "@/components/ProductForm";
import { api } from "@/lib/api";

export default function AddProductPage() {
  const { data } = authClient.useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const submit = async (d) => {
    setLoading(true);
    try {
      await api("/api/products", { method: "POST", auth: true, body: d });
      toast.success("Product submitted! It will appear after admin approval.");
      router.push("/dashboard/my-products");
    } catch (e) {
      toast.error(e.message);
      if (/premium/i.test(e.message)) router.push("/dashboard/premium");
    } finally { setLoading(false); }
  };

  if (!isPremium(data?.user)) {
    return (
      <div className="card bg-base-100 shadow max-w-xl mx-auto">
        <div className="card-body items-center text-center">
          <span className="text-5xl">👑</span>
          <h2 className="text-2xl font-extrabold mt-2">Premium required</h2>
          <p className="opacity-80">Vendors unlock product creation with a one-time Premium payment. No subscription.</p>
          <Link href="/dashboard/premium" className="btn btn-primary mt-3">Upgrade to Premium</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <h2 className="text-2xl font-extrabold mb-1">Add Product</h2>
      <p className="opacity-70 text-sm mb-5">Your product starts as <b>pending</b> and goes live after admin approval.</p>
      <div className="card bg-base-100 shadow"><div className="card-body">
        <ProductForm onSubmit={submit} loading={loading} label="Submit for approval" />
      </div></div>
    </div>
  );
}
