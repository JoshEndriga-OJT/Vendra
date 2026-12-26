"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { addToCart } from "@/lib/cart";
import { Quantity } from "./quantity";

export function AddToCart({ productId, inStock }: { productId: string; inStock: boolean }) {
  const [quantity, setQuantity] = useState(1);
  const toast = useToast();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {inStock && <Quantity value={quantity} onChange={setQuantity} />}
      <button
        className="btn-primary flex-1 py-3"
        disabled={!inStock}
        onClick={() => {
          addToCart(productId, quantity);
          toast("Added to cart");
        }}
      >
        {inStock ? "Add to Cart" : "Out of stock"}
      </button>
    </div>
  );
}
