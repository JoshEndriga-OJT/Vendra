"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { SECTION_DEFAULTS, SECTION_LABELS, sectionSchemas, type SectionType } from "@/lib/sections";
import { fieldMap } from "./field-map";
import { ImageField } from "./image-field";
import type { AdminSection } from "./section-builder";
import { useAction } from "./use-action";

type FieldDef = { name: string; label: string; kind?: "textarea" | "image" | "count" | "position" };

const BUTTON: FieldDef[] = [
  { name: "buttonLabel", label: "Button label" },
  { name: "buttonLink", label: "Button link" },
];

const FIELDS: Record<SectionType, FieldDef[]> = {
  hero: [{ name: "heading", label: "Heading" }, { name: "subheading", label: "Subheading", kind: "textarea" }, ...BUTTON, { name: "backgroundImageUrl", label: "Background image URL", kind: "image" }],
  featured_products: [{ name: "sectionTitle", label: "Title" }, { name: "sectionSubtitle", label: "Subtitle" }, { name: "maxItems", label: "Max items", kind: "count" }],
  promo_banner: [{ name: "badgeText", label: "Badge" }, { name: "headline", label: "Headline" }, { name: "description", label: "Description", kind: "textarea" }, { name: "codeText", label: "Promo code (display only)" }, ...BUTTON],
  about_split: [{ name: "heading", label: "Heading" }, { name: "bodyText", label: "Body text", kind: "textarea" }, { name: "imageUrl", label: "Image URL", kind: "image" }, { name: "imagePosition", label: "Image position", kind: "position" }, ...BUTTON],
};

export function SectionForm({ section, onClose }: { section: AdminSection; onClose: () => void }) {
  const [form, setForm] = useState<Record<string, unknown>>({ ...SECTION_DEFAULTS[section.type], ...section.content });
  const { run, pending, errors, setErrors } = useAction();
  const set = (name: string, value: string) => setForm((f) => ({ ...f, [name]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = sectionSchemas[section.type].safeParse(form);
    if (!parsed.success) return setErrors(fieldMap(parsed.error));
    if (await run(`/api/admin/sections/${section.id}`, "PUT", { content: parsed.data }, "Section saved")) onClose();
  }

  return (
    <Modal title={`Edit ${SECTION_LABELS[section.type].toLowerCase()}`} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {FIELDS[section.type].map(({ name, label, kind }) => {
          const value = String(form[name] ?? "");
          if (kind === "image") return <ImageField key={name} label={label} value={value} error={errors[name]} onChange={(v) => set(name, v)} />;
          return (
            <Field key={name} label={label} error={errors[name]}>
              {kind === "textarea" ? (
                <textarea className="input" rows={4} value={value} onChange={(e) => set(name, e.target.value)} />
              ) : kind === "count" ? (
                <input type="number" min={4} max={8} className="input" value={value} onChange={(e) => set(name, e.target.value)} />
              ) : kind === "position" ? (
                <select className="input" value={value} onChange={(e) => set(name, e.target.value)}>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              ) : (
                <input className="input" value={value} onChange={(e) => set(name, e.target.value)} />
              )}
            </Field>
          );
        })}
        <button className="btn-primary w-full" disabled={pending}>{pending ? "Saving..." : "Save section"}</button>
      </form>
    </Modal>
  );
}
