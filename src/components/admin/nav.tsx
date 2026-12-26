"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FolderTree, LayoutDashboard, LayoutTemplate, LogOut, Package, Settings, ShoppingBag } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { request } from "@/lib/client";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/pages", label: "Homepage", icon: LayoutTemplate },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav() {
  const path = usePathname();
  const toast = useToast();
  const item = "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm";

  async function logout() {
    try {
      await request("/api/auth/logout", "POST");
      window.location.assign("/admin/login");
    } catch {
      toast("Could not sign out. Try again.", "error");
    }
  }

  return (
    <nav className="flex gap-1 overflow-x-auto p-2 md:flex-col md:p-3">
      {LINKS.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className={`${item} ${path === href ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800"}`}>
          <Icon className="size-4" /> {label}
        </Link>
      ))}
      <Link href="/" target="_blank" className={`${item} text-slate-300 hover:bg-slate-800`}>
        <ExternalLink className="size-4" /> View store
      </Link>
      <button onClick={logout} className={`${item} text-slate-300 hover:bg-slate-800`}>
        <LogOut className="size-4" /> Sign out
      </button>
    </nav>
  );
}
