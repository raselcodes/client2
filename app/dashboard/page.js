"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fmtDate, money, STATUS_STYLES } from "@/lib/api";

const Stat = ({ title, value, accent }) => (
  <div className="stats shadow bg-base-100 w-full">
    <div className="stat">
      <div className="stat-title">{title}</div>
      <div className={`stat-value ${accent ? "text-primary" : ""}`}>{value ?? "—"}</div>
    </div>
  </div>
);

export default function DashboardOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api("/api/dashboard/stats", { auth: true }).then(setStats).catch((e) => { toast.error(e.message); setStats({}); });
  }, []);

  if (!stats) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28" />)}</div>;

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-2xl font-extrabold">Overview</h2>
        <p className="opacity-70 capitalize">{stats.role} account{stats.premium ? " · Premium active" : ""}</p>
      </div>

      {stats.role === "admin" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat title="Total users" value={stats.totalUsers} accent />
          <Stat title="Vendors" value={stats.totalVendors} />
          <Stat title="Customers" value={stats.totalCustomers} />
          <Stat title="Premium vendors" value={stats.totalPremiumVendors} accent />
          <Stat title="Total products" value={stats.totalProducts} />
          <Stat title="Pending approvals" value={stats.pendingProducts} />
          <Stat title="Total orders" value={stats.totalOrders} accent />
          <Stat title="Pending / Completed" value={`${stats.pendingOrders} / ${stats.completedOrders}`} />
        </div>
      )}
      {stats.role === "vendor" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat title="Total products" value={stats.totalProducts} accent />
          <Stat title="Approved" value={stats.approvedProducts} />
          <Stat title="Pending approval" value={stats.pendingProducts} />
          <Stat title="Rejected" value={stats.rejectedProducts} />
          <Stat title="Incoming orders" value={stats.totalOrders} accent />
          <Stat title="Pending orders" value={stats.pendingOrders} />
          <Stat title="Accepted orders" value={stats.acceptedOrders} />
          <Stat title="Cancelled orders" value={stats.cancelledOrders} />
        </div>
      )}
      {stats.role === "user" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat title="Total orders" value={stats.totalOrders} accent />
          <Stat title="Pending" value={stats.pendingOrders} />
          <Stat title="Accepted" value={stats.acceptedOrders} />
          <Stat title="Completed" value={stats.completedOrders} />
        </div>
      )}

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <h3 className="font-bold text-lg">Recent orders</h3>
          {!stats.recentOrders?.length ? (
            <p className="opacity-70 text-sm">
              No orders yet. {stats.role === "user" && <Link href="/browse" className="link link-primary">Browse Pizza &amp; Pitha</Link>}
              {stats.role === "vendor" && <Link href="/dashboard/add-product" className="link link-primary">Add your first product</Link>}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead><tr><th>Product</th><th>{stats.role === "vendor" ? "Customer" : stats.role === "admin" ? "Customer / Vendor" : "Vendor"}</th><th>Qty</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td className="flex items-center gap-2"><img src={o.productImage} alt="" className="w-10 h-10 rounded object-cover" />{o.productName}</td>
                      <td>{stats.role === "vendor" ? `${o.customerName} (${o.customerEmail})` : stats.role === "admin" ? `${o.customerName} → ${o.vendorName}` : o.vendorName}</td>
                      <td>{o.quantity}</td><td>{money(o.totalAmount)}</td>
                      <td><span className={`badge badge-sm capitalize ${STATUS_STYLES[o.status] || ""}`}>{o.status}</span></td>
                      <td>{fmtDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
