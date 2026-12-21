"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import ProductCard, { ProductSkeletons } from "@/components/ProductCard";

const PIZZA_IMG = "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1600&h=1000&fit=crop";
const PITHA_IMG = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=800&fit=crop";

export default function Home() {
  const [products, setProducts] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api("/api/products/public?sort=newest&limit=6").then((r) => setProducts(r.items || [])).catch((e) => { toast.error(e.message); setProducts([]); });
    api("/api/stats").then(setStats).catch(() => {});
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="brand-gradient text-white">
        <div className="max-w-6xl mx-auto px-6 py-20 text-center">
          <span className="badge badge-neutral badge-lg">Fresh • Homemade • Verified vendors</span>
          <h1 className="text-4xl md:text-6xl font-extrabold mt-5 leading-tight drop-shadow">
            Hot Pizza &amp; Traditional Pitha,
            <br className="hidden md:block" /> delivered from home kitchens
          </h1>
          <p className="py-6 text-lg opacity-95 max-w-2xl mx-auto">
            Browse approved Pizza and Pitha made by trusted local vendors. Pick your favourite, place an order, and the vendor prepares it fresh for you.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/browse" className="btn btn-neutral btn-lg text-white">Browse Pizza &amp; Pitha</Link>
            <Link href="/browse?category=Pitha" className="btn btn-outline btn-lg text-white border-white/70 hover:bg-white/10">Order Pitha</Link>
            <Link href="/premium" className="btn btn-ghost btn-lg text-white">Sell with us — Vendor Premium</Link>
          </div>
          {stats && (
            <div className="stats stats-horizontal shadow mt-12 bg-white/15 text-white backdrop-blur">
              <div className="stat place-items-center"><div className="stat-title text-white/80">Approved foods</div><div className="stat-value">{stats.totalProducts}</div></div>
              <div className="stat place-items-center"><div className="stat-title text-white/80">Vendors</div><div className="stat-value">{stats.vendors}</div></div>
              <div className="stat place-items-center"><div className="stat-title text-white/80">Orders placed</div><div className="stat-value">{stats.totalOrders}</div></div>
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-6 pt-16">
        <h2 className="section-title">What are you craving?</h2>
        <p className="section-sub">Two beloved categories, made fresh by local vendors.</p>
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/browse?category=Pizza" className="card image-full shadow-xl h-64 group overflow-hidden">
            <figure><img src={PIZZA_IMG} alt="Pizza" className="group-hover:scale-105 transition duration-500" /></figure>
            <div className="card-body justify-end">
              <h3 className="card-title text-3xl text-white drop-shadow">Pizza</h3>
              <p className="text-white/90">Wood-fired style slices, loaded toppings, cheesy pull.</p>
              <span className="btn btn-primary btn-sm w-max mt-2">Browse Pizza</span>
            </div>
          </Link>
          <Link href="/browse?category=Pitha" className="card image-full shadow-xl h-64 group overflow-hidden">
            <figure><img src={PITHA_IMG} alt="Pitha" className="group-hover:scale-105 transition duration-500" /></figure>
            <div className="card-body justify-end">
              <h3 className="card-title text-3xl text-white drop-shadow">Pitha</h3>
              <p className="text-white/90">Chitoi, vapa, patisapta &amp; more — just like grandma made.</p>
              <span className="btn btn-primary btn-sm w-max mt-2">Browse Pitha</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-6xl mx-auto px-6 pt-16">
        <h2 className="section-title">Featured fresh today</h2>
        <p className="section-sub">The newest approved products from our vendors.</p>
        {!products ? <ProductSkeletons /> : products.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
        ) : (
          <p className="text-center opacity-70 py-10">No approved food yet. Be the first vendor to add Pizza or Pitha!</p>
        )}
        <div className="text-center mt-8"><Link href="/browse" className="btn btn-primary">See all food</Link></div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 pt-16">
        <h2 className="section-title">How ordering works</h2>
        <p className="section-sub">Simple, safe and tasty in three steps.</p>
        <ul className="steps steps-vertical md:steps-horizontal w-full">
          <li className="step step-primary">Browse approved Pizza &amp; Pitha</li>
          <li className="step step-primary">Log in and place your order (Demo Payment)</li>
          <li className="step step-primary">Vendor accepts — track it in your dashboard</li>
        </ul>
      </section>

      {/* Vendor CTA */}
      <section className="max-w-6xl mx-auto px-6 pt-16">
        <div className="card brand-gradient text-white shadow-xl">
          <div className="card-body items-center text-center py-12">
            <h2 className="text-3xl md:text-4xl font-bold">Are you a home chef?</h2>
            <p className="max-w-xl opacity-95 mt-2">
              Register as a Vendor, unlock product creation with a one-time Premium payment, and start selling your Pizza &amp; Pitha to thousands of customers.
            </p>
            <div className="flex gap-3 mt-4 flex-wrap justify-center">
              <Link href="/register" className="btn btn-neutral text-white">Join as Vendor</Link>
              <Link href="/premium" className="btn btn-outline text-white border-white/70 hover:bg-white/10">See Premium details</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
