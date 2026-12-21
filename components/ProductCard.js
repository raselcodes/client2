import Link from "next/link";
import { money } from "@/lib/api";

export default function ProductCard({ p }) {
  return (
    <div className="card bg-base-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition overflow-hidden h-full group">
      <figure className="relative">
        <img src={p.image} alt={p.name} className="h-48 w-full object-cover group-hover:scale-[1.04] transition duration-300" />
        <span className="badge badge-primary absolute top-3 left-3 shadow">{p.category}</span>
        <span className="badge badge-neutral absolute bottom-3 right-3 shadow">{money(p.price)}</span>
      </figure>
      <div className="card-body">
        <h3 className="card-title line-clamp-1">{p.name}</h3>
        <p className="text-sm opacity-70 line-clamp-2">{p.description}</p>
        <p className="text-xs opacity-60">By {p.vendorName || "Vendor"}</p>
        <div className="card-actions mt-auto pt-2">
          <Link href={`/products/${p._id}`} className="btn btn-primary btn-sm w-full">View &amp; Order</Link>
        </div>
      </div>
    </div>
  );
}

export const ProductSkeletons = ({ n = 6 }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: n }, (_, i) => <div key={i} className="skeleton h-96" />)}
  </div>
);
