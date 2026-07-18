import { X } from "lucide-react";
import { useEffect } from "react";

export default function Modal({ title, subtitle, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-md rounded-card bg-card border border-line shadow-lift animate-[riseIn_0.18s_ease-out]"
      >
        <div className="ledger-tab bg-ledger-600 rounded-t-card px-6 py-4 flex items-start justify-between">
          <div>
            <h2 className="font-display text-lg text-white tracking-wide">{title}</h2>
            {subtitle && <p className="text-ledger-100 text-xs mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="text-ledger-100 hover:text-white transition-colors mt-0.5"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
