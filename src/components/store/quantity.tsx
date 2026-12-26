import { Minus, Plus } from "lucide-react";

export function Quantity({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
      <button type="button" className="btn-icon" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus className="size-4" /></button>
      <span className="w-8 text-center text-sm font-medium" aria-live="polite">{value}</span>
      <button type="button" className="btn-icon" aria-label="Increase quantity" disabled={value >= 99} onClick={() => onChange(value + 1)}><Plus className="size-4" /></button>
    </div>
  );
}
