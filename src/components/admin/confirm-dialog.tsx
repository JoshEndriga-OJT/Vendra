"use client";

import { Modal } from "@/components/ui/modal";

export function ConfirmDialog(props: { title: string; message: string; pending: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal title={props.title} onClose={props.onCancel}>
      <p className="text-sm text-slate-600">{props.message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn-secondary" onClick={props.onCancel}>Cancel</button>
        <button className="btn-danger" disabled={props.pending} onClick={props.onConfirm}>{props.pending ? "Deleting..." : "Delete"}</button>
      </div>
    </Modal>
  );
}
