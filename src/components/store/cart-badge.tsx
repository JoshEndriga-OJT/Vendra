"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";

export function CartBadge() {
  const count = useCart().reduce((sum, l) => sum + l.quantity, 0);
  return (
    <Link href="/cart" className="relative p-2" aria-label={`Cart, ${count} items`}>
      <ShoppingCart className="size-5" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-indigo-600 px-1 text-center text-xs font-bold text-white">{count}</span>
      )}
    </Link>
  );
}
