"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { api, CATEGORIES } from "@/lib/api";
import ProductCard, { ProductSkeletons } from "@/components/ProductCard";

function BrowseInner() {
  const params = useSearchParams();
  const [items, setItems] = useState(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.get("category") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(null);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "9", sort });
    if (search) qs.set("search", search);
    if (category) qs.set("category", category);
    if (minPrice) qs.set("minPrice", minPrice);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    const t = setTimeout(() => {
      api(`/api/products/public?${qs}`)
        .then((r) => { setItems(r.items || []); setTotal(r.total || 0); setPages(r.pages || 1); })
        .catch((e) => { setError(e.message); setItems([]); toast.error(e.message); });
    }, 300);
    return () => clearTimeout(t);
  }, [search, category, minPrice, maxPrice, sort, page]);

  const resetPage = (fn) => (v) => { fn(v); setPage(1); };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl md:text-4xl font-extrabold">Browse Pizza <span className="brand-text-gradient">&amp; Pitha</span></h1>
      <p className="opacity-70 mt-2">Only admin-approved products are shown here. Prices are fixed by vendors; orders use Demo Payment.</p>

      <div className="flex flex-col lg:flex-row gap-3 mt-8 mb-8">
        <input value={search} onChange={(e) => resetPage(setSearch)(e.target.value)} placeholder="Search by name…" className="input input-bordered flex-1" />
        <select value={category} onChange={(e) => resetPage(setCategory)(e.target.value)} className="select select-bordered">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input value={minPrice} onChange={(e) => resetPage(setMinPrice)(e.target.value)} type="number" min="0" placeholder="Min ৳" className="input input-bordered w-full lg:w-28" />
        <input value={maxPrice} onChange={(e) => resetPage(setMaxPrice)(e.target.value)} type="number" min="0" placeholder="Max ৳" className="input input-bordered w-full lg:w-28" />
        <select value={sort} onChange={(e) => resetPage(setSort)(e.target.value)} className="select select-bordered">
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
      </div>

      <p className="text-sm opacity-70 mb-4">{items ? `${total} item(s) found` : "Loading…"}</p>

      {!items ? (
        <ProductSkeletons n={6} />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : items.length ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => <ProductCard key={p._id} p={p} />)}
          </div>
          {pages > 1 && (
            <div className="join mt-10 flex justify-center">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => setPage(n)} className={`join-item btn ${n === page ? "btn-primary" : ""}`}>{n}</button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 bg-base-100 rounded-box shadow">
          <p className="text-xl font-bold">Nothing matches those filters yet</p>
          <p className="opacity-70 mt-2">Try clearing the search or price range.</p>
          <button onClick={() => { setSearch(""); setCategory(""); setMinPrice(""); setMaxPrice(""); setPage(1); }} className="btn btn-primary mt-5">Clear filters</button>
          <p className="mt-4 text-sm">Hungry for something specific? <Link href="/register" className="link link-primary">Become a vendor</Link> and add it.</p>
        </div>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return <Suspense fallback={<div className="max-w-6xl mx-auto p-8"><div className="skeleton h-96" /></div>}><BrowseInner /></Suspense>;
}
