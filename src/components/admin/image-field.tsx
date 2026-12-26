"use client";

import { Field } from "@/components/ui/field";
import { SafeImage } from "@/components/ui/safe-image";

export function ImageField(props: { label: string; value: string; error?: string; onChange: (value: string) => void }) {
  return (
    <div className="space-y-2">
      <Field label={props.label} error={props.error} hint="Paste a direct image URL">
        <input className="input" value={props.value} onChange={(e) => props.onChange(e.target.value)} placeholder="https://..." />
      </Field>
      {props.value && <SafeImage src={props.value} alt="Preview" className="h-32 w-full rounded-lg" />}
    </div>
  );
}
