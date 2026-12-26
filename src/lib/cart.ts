"use client";

import { useSyncExternalStore } from "react";

export type CartLine = { productId: string; quantity: number };
const KEY = "vendra-cart";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let lines: CartLine[] | null = null;

function parse(raw: string | null): CartLine[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) return [];
    return value
      .filter((l) => typeof l?.productId === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
      .slice(0, 50)
      .map((l) => ({ productId: l.productId, quantity: Math.min(l.quantity, 99) }));
  } catch {
    return [];
  }
}

function read() {
  if (lines) return lines;
  try {
    lines = parse(localStorage.getItem(KEY));
  } catch {
    lines = [];
  }
  return lines;
}

function write(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (error) {
    console.warn("Cart could not be saved", error);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps multiple tabs in step.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    lines = parse(e.newValue);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function addToCart(productId: string, quantity: number) {
  const current = read().find((l) => l.productId === productId);
  setQuantity(productId, (current?.quantity ?? 0) + quantity);
}

export function setQuantity(productId: string, quantity: number) {
  const next = Math.max(0, Math.min(99, Math.floor(quantity)));
  const all = read();
  if (next === 0) return write(all.filter((l) => l.productId !== productId));
  write(
    all.some((l) => l.productId === productId)
      ? all.map((l) => (l.productId === productId ? { productId, quantity: next } : l))
      : [...all, { productId, quantity: next }],
  );
}

export const clearCart = () => write([]);
