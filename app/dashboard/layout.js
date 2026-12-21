"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { authClient } from "@/lib/auth-client";

export default function DashboardLayout({ children }) {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isPending && !data) router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
  }, [isPending, data, router, pathname]);

  if (isPending || !data) {
    return <div className="max-w-6xl mx-auto p-8"><div className="skeleton h-[32rem] w-full" /></div>;
  }
  return <DashboardShell>{children}</DashboardShell>;
}
