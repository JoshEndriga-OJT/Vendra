import type { Metadata } from "next";
import Link from "next/link";
import { CartBadge } from "@/components/store/cart-badge";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { storeName } = await getSettings();
  return { title: { default: storeName, template: `%s · ${storeName}` } };
}

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className="flex min-h-dvh flex-col">
      {s.announcementEnabled && s.announcementText && (
        <p className="bg-slate-900 px-4 py-2 text-center text-sm text-white">{s.announcementText}</p>
      )}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="wrap flex h-16 items-center gap-3 sm:gap-6">
          <Link href="/" className="mr-auto flex min-w-0 items-center gap-2 text-base font-bold sm:text-lg">
            {s.logoUrl && <img src={s.logoUrl} alt="" className="size-8 rounded object-contain" />}
            <span className="truncate">{s.storeName}</span>
          </Link>
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/">Home</Link>
            <Link href="/products">Shop</Link>
          </nav>
          <CartBadge />
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-12 border-t border-slate-200 bg-white py-8 text-sm text-slate-500">
        <div className="wrap space-y-1">
          <p className="font-semibold text-slate-900">{s.storeName}</p>
          {s.footerText && <p>{s.footerText}</p>}
          <p>{[s.contactEmail, s.contactPhone].filter(Boolean).join(" · ")}</p>
        </div>
      </footer>
    </div>
  );
}
