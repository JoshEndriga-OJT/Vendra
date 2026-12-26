"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { settingsSchema } from "@/lib/validation";
import { fieldMap } from "./field-map";
import { ImageField } from "./image-field";
import { Toggle } from "./toggle";
import { useAction } from "./use-action";

type Settings = {
  storeName: string;
  logoUrl: string;
  announcementText: string;
  announcementEnabled: boolean;
  currency: string;
  contactEmail: string;
  contactPhone: string;
  footerText: string;
};

export function SettingsForm({ initial }: { initial: Settings }) {
  const [form, setForm] = useState(initial);
  const { run, pending, errors, setErrors } = useAction();
  const set = (patch: Partial<Settings>) => setForm((f) => ({ ...f, ...patch }));
  const input = (name: Exclude<keyof Settings, "announcementEnabled">) => (
    <input className="input" value={form[name]} onChange={(e) => set({ [name]: e.target.value })} />
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = settingsSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldMap(parsed.error));
    run("/api/admin/settings", "PUT", parsed.data, "Settings saved");
  }

  return (
    <form onSubmit={submit} noValidate className="card max-w-2xl space-y-4 p-5">
      <Field label="Store name" error={errors.storeName}>{input("storeName")}</Field>
      <ImageField label="Logo URL" value={form.logoUrl} error={errors.logoUrl} onChange={(logoUrl) => set({ logoUrl })} />
      <Field label="Announcement text" error={errors.announcementText}>{input("announcementText")}</Field>
      <div className="flex items-center gap-3 text-sm">
        <Toggle label="Show announcement bar" checked={form.announcementEnabled} onChange={(announcementEnabled) => set({ announcementEnabled })} />
        Show announcement bar
      </div>
      <Field label="Currency" error={errors.currency} hint="Changes the symbol only. Prices are not converted.">{input("currency")}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact email" error={errors.contactEmail}>{input("contactEmail")}</Field>
        <Field label="Contact phone" error={errors.contactPhone}>{input("contactPhone")}</Field>
      </div>
      <Field label="Footer text" error={errors.footerText}>{input("footerText")}</Field>
      <button className="btn-primary" disabled={pending}>{pending ? "Saving..." : "Save settings"}</button>
    </form>
  );
}
