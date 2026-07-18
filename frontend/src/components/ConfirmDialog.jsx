import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({ title, message, confirmLabel = "Delete", onConfirm, onCancel, busy }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onCancel} aria-hidden="true" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-sm rounded-card bg-card border border-line shadow-lift p-6 animate-[riseIn_0.18s_ease-out]"
      >
        <div className="flex items-start gap-3">
          <div className="shrink-0 rounded-full bg-rust-500/10 p-2 text-rust-600">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 className="font-display text-lg text-ink">{title}</h2>
            <p className="text-sm text-muted mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm rounded-md border border-line text-ink hover:bg-paper transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="px-4 py-2 text-sm rounded-md bg-rust-500 text-white hover:bg-rust-600 transition-colors disabled:opacity-60"
          >
            {busy ? "Removing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
