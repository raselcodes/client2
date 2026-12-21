"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { isPremium, normalizeRole } from "@/lib/api";
import ThemeToggle from "@/components/ThemeToggle";

export default function Navbar() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user;
  const role = normalizeRole(user?.role);
  const [open, setOpen] = useState(false);
  const logout = async () => {
    await authClient.signOut();
    toast.success("You have been logged out");
    setOpen(false);
  };

  return (
    <header className="navbar bg-base-100/90 backdrop-blur shadow-sm sticky top-0 z-50 px-4 md:px-8 border-b border-primary/10">
      <div className="navbar-start">
        <div className="dropdown lg:hidden">
          <div tabIndex={0} role="button" className="btn btn-ghost btn-circle" aria-label="Menu">☰</div>
          <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-box z-50 mt-3 w-56 p-2 shadow">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/browse">Browse Pizza</Link></li>
            {user && <li><Link href="/dashboard">My Dashboard</Link></li>}
            <li><Link href="/premium">Vendor Premium</Link></li>
          </ul>
        </div>
        <Link href="/" className="text-xl md:text-2xl font-extrabold tracking-tight">
          <span className="brand-text-gradient">Pizza &amp; Pitha</span>
          <span className="hidden sm:inline text-xs font-semibold opacity-60 ml-2">marketplace</span>
        </Link>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 font-medium">
          <li><Link href="/">Home</Link></li>
          <li><Link href="/browse">Browse Pizza</Link></li>
          <li><Link href="/premium">Vendor Premium</Link></li>
          {user && <li><Link href="/dashboard">Dashboard</Link></li>}
        </ul>
      </div>
      <div className="navbar-end flex items-center gap-2">
        <ThemeToggle />
        {isPending ? (
          <div className="skeleton h-10 w-10 rounded-full" />
        ) : user ? (
          <>
            {isPremium(user) && <span className="badge badge-primary hidden sm:inline-flex">Premium</span>}
            <span className="badge badge-outline capitalize hidden md:inline-flex">{role}</span>
            <div className="dropdown dropdown-end">
              <div tabIndex={0} role="button" className="avatar tooltip tooltip-bottom" data-tip={user.name}>
                <div className="w-10 rounded-full ring ring-primary ring-offset-2">
                  <img
                    src={user.image || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name || "user")}`}
                    alt={user.name}
                  />
                </div>
              </div>
              <ul tabIndex={0} className="menu dropdown-content bg-base-100 rounded-box z-50 mt-3 w-56 p-2 shadow">
                <li className="menu-title">{user.name}<span className="normal-case font-normal">{user.email}</span></li>
                <li><Link href="/dashboard">Dashboard</Link></li>
                <li><Link href="/dashboard/my-orders">My Orders</Link></li>
                {role === "vendor" && <><li><Link href="/dashboard/my-products">My Products</Link></li><li><Link href="/dashboard/incoming-orders">Incoming Orders</Link></li></>}
                {role === "vendor" && <li><Link href="/dashboard/premium">{isPremium(user) ? "Premium active" : "Get Premium"}</Link></li>}
                {role === "admin" && <li><Link href="/dashboard/admin-approvals">Product Approvals</Link></li>}
                <li><Link href="/dashboard/profile">Profile Settings</Link></li>
              </ul>
            </div>
            <button onClick={logout} className="btn btn-primary btn-sm">Logout</button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Sign up</Link>
          </>
        )}
      </div>
    </header>
  );
}
