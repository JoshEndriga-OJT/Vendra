"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { Loader2, Search } from "lucide-react";

export function CatalogSearch({ q, category }: { q: string; category: string }) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pending, startTransition] = useTransition();

  function search(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const params = new URLSearchParams();
      if (value.trim()) params.set("q", value.trim());
      if (category) params.set("category", category);
      startTransition(() => router.replace(`/products?${params}`, { scroll: false }));
    }, 300);
  }

  const Icon = pending ? Loader2 : Search;
  return (
    <div className="relative max-w-sm">
      <Icon className={`absolute left-3 top-2.5 size-4 text-slate-400 ${pending ? "animate-spin" : ""}`} />
      <input type="search" className="input pl-9" placeholder="Search products" aria-label="Search products" maxLength={80} defaultValue={q} onChange={(e) => search(e.target.value)} />
    </div>
  );
}
