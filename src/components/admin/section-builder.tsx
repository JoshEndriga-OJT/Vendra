"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Empty } from "@/components/ui/field";
import { SECTION_LABELS, SECTION_TYPES, type SectionType } from "@/lib/sections";
import { ConfirmDialog } from "./confirm-dialog";
import { SectionForm } from "./section-form";
import { Toggle } from "./toggle";
import { useAction } from "./use-action";

export type AdminSection = { id: string; type: SectionType; isEnabled: boolean; content: Record<string, unknown> };

export function SectionBuilder({ sections }: { sections: AdminSection[] }) {
  const [type, setType] = useState<SectionType>("hero");
  const [editing, setEditing] = useState<AdminSection | null>(null);
  const [deleting, setDeleting] = useState<AdminSection | null>(null);
  const { run, pending } = useAction();
  const base = "/api/admin/sections";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title mb-0">Homepage sections</h1>
        <div className="flex gap-2">
          <select className="input" aria-label="Section type" value={type} onChange={(e) => setType(e.target.value as SectionType)}>
            {SECTION_TYPES.map((t) => <option key={t} value={t}>{SECTION_LABELS[t]}</option>)}
          </select>
          <button className="btn-primary shrink-0" disabled={pending} onClick={() => run(base, "POST", { type }, "Section added (hidden until you enable it)")}>
            <Plus className="size-4" /> Add
          </button>
        </div>
      </div>
      {sections.length === 0 && <Empty title="No sections yet">Add one to build your homepage.</Empty>}
      <ul className="space-y-3">
        {sections.map((s, i) => {
          const name = String(s.content.heading ?? s.content.sectionTitle ?? s.content.headline ?? "Untitled");
          return (
            <li key={s.id} className="card flex flex-wrap items-center gap-3 p-4">
              <div className="flex">
                <button className="btn-icon" aria-label="Move up" disabled={pending || i === 0} onClick={() => run(`${base}/${s.id}/move`, "POST", { direction: "up" }, "Order updated")}><ArrowUp className="size-4" /></button>
                <button className="btn-icon" aria-label="Move down" disabled={pending || i === sections.length - 1} onClick={() => run(`${base}/${s.id}/move`, "POST", { direction: "down" }, "Order updated")}><ArrowDown className="size-4" /></button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-wide text-slate-500">{SECTION_LABELS[s.type]}{!s.isEnabled && " · hidden"}</p>
                <p className="truncate font-medium">{name}</p>
              </div>
              <Toggle label={`Show ${name}`} checked={s.isEnabled} disabled={pending} onChange={(isEnabled) => run(`${base}/${s.id}`, "PATCH", { isEnabled }, isEnabled ? "Section shown" : "Section hidden")} />
              <button className="btn-icon" aria-label={`Edit ${name}`} onClick={() => setEditing(s)}><Pencil className="size-4" /></button>
              <button className="btn-icon text-rose-600" aria-label={`Delete ${name}`} onClick={() => setDeleting(s)}><Trash2 className="size-4" /></button>
            </li>
          );
        })}
      </ul>
      {editing && <SectionForm section={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete section"
          message={`Delete this ${SECTION_LABELS[deleting.type].toLowerCase()} section? This can't be undone.`}
          pending={pending}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            await run(`${base}/${deleting.id}`, "DELETE", undefined, "Section deleted");
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
