import { formatMoney } from "@/lib/format";

export function Price({ price, compareAtPrice, currency }: { price: number; compareAtPrice: number | null; currency: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-2">
      <span className="font-bold">{formatMoney(price, currency)}</span>
      {compareAtPrice !== null && compareAtPrice > price && (
        <s className="text-sm text-slate-400">{formatMoney(compareAtPrice, currency)}</s>
      )}
    </p>
  );
}
