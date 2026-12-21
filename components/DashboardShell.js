"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { isPremium, normalizeRole } from "@/lib/api";
import ThemeToggle from "@/components/ThemeToggle";

// One reusable admin-panel shell for all three roles; navigation is role-driven.
export default function DashboardShell({ children }) {
  const { data, isPending } = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();
  const user = data?.user;
  const role = normalizeRole(user?.role);
  const premium = isPremium(user);

  const navByRole = {
    user: [
      ["/dashboard", "Overview", "▦"],
      ["/dashboard/my-orders", "My Orders", "🧾"],
      ["/dashboard/profile", "Profile Settings", "⚙️"],
    ],
    vendor: [
      ["/dashboard", "Overview", "▦"],
      ["/dashboard/my-products", "My Products", "🍕"],
      ["/dashboard/add-product", "Add Product", "➕"],
      ["/dashboard/incoming-orders", "Incoming Orders", "📥"],
      ["/dashboard/premium", premium ? "Premium (Active)" : "Premium Status", "👑"],
      ["/dashboard/profile", "Profile Settings", "⚙️"],
    ],
    admin: [
      ["/dashboard", "Overview", "▦"],
      ["/dashboard/admin-users", "All Users", "👥"],
      ["/dashboard/admin-vendors", "All Vendors", "👨‍🍳"],
      ["/dashboard/admin-customers", "All Customers", "🛒"],
      ["/dashboard/admin-approvals", "Product Approvals", "✅"],
      ["/dashboard/admin-products", "All Products", "🍴"],
      ["/dashboard/admin-orders", "All Orders", "🧾"],
      ["/dashboard/payments", "Payment Records", "💳"],
      ["/dashboard/settings", "Settings", "🛠️"],
    ],
  };
  const nav = navByRole[role] || navByRole.user;

  const logout = async () => {
    await authClient.signOut();
    toast.success("Logged out");
    router.push("/");
  };

  if (isPending) return <div className="max-w-6xl mx-auto p-8"><div className="skeleton h-[32rem] w-full" /></div>;
  if (!user) return null; // layout redirect handles logged-out users

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-base-content/10">
        <div className="flex items-center gap-3">
          <div className="avatar">
            <div className="w-12 rounded-full ring ring-primary">
              <img src={user.image || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name || "user")}`} alt={user.name} />
            </div>
          </div>
          <div className="min-w-0">
            <p className="font-bold truncate">{user.name}</p>
            <p className="text-xs opacity-70 truncate">{user.email}</p>
          </div>
        </div>
        <div className="flex gap-2 mt-3 flex-wrap">
          <span className="badge badge-primary capitalize">{role}</span>
          {role === "vendor" && (
            <span className={`badge ${premium ? "badge-success" : "badge-warning"}`}>{premium ? "Premium ✓" : "Not Premium"}</span>
          )}
        </div>
      </div>
      <ul className="menu p-3 gap-1 flex-1">
        {nav.map(([href, label, icon]) => {
          const active = href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} className={active ? "bg-primary text-primary-content font-semibold" : ""}>
                <span>{icon}</span> {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="p-3 border-t border-base-content/10">
        <Link href="/" className="btn btn-ghost btn-sm w-full justify-start">🏠 Back to store</Link>
        <button onClick={logout} className="btn btn-error btn-outline btn-sm w-full justify-start mt-1">⏻ Logout</button>
      </div>
    </div>
  );

  return (
    <div className="drawer lg:drawer-open">
      <input id="dash-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col min-h-[calc(100vh-4rem)]">
        <header className="navbar bg-base-100 border-b border-primary/10 px-4 sticky top-16 z-30">
          <div className="flex-none lg:hidden">
            <label htmlFor="dash-drawer" className="btn btn-ghost btn-square drawer-button" aria-label="Open menu">☰</label>
          </div>
          <div className="flex-1">
            <h1 className="font-extrabold capitalize">
              {role === "admin" ? "Admin Dashboard" : role === "vendor" ? "Vendor Dashboard" : "My Dashboard"}
            </h1>
          </div>
          <ThemeToggle />
          <span className="badge badge-outline capitalize hidden sm:inline-flex">{role}</span>
        </header>
        <main className="p-4 md:p-6 flex-1">{children}</main>
      </div>
      <div className="drawer-side z-40">
        <label htmlFor="dash-drawer" aria-label="Close menu" className="drawer-overlay" />
        <aside className="w-72 min-h-full bg-base-100 border-r border-primary/10">{sidebar}</aside>
      </div>
    </div>
  );
}
