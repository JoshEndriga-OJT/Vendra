import { Store } from "lucide-react";
import { AdminNav } from "@/components/admin/nav";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · Vendra" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <aside className="bg-slate-900 md:sticky md:top-0 md:h-dvh">
        <div className="flex items-center gap-2 px-5 pt-4 font-bold text-white">
          <Store className="size-5 text-indigo-400" /> Vendra
          <span className="ml-auto truncate text-xs font-normal text-slate-400">{admin.name}</span>
        </div>
        <AdminNav />
      </aside>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
