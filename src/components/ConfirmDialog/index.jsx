import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";
import "./index.css";
import { t } from "../../i18n";

// App-styled "Are you sure?" popup, used instead of the browser's confirm().
// Rendered on <body> so page animations and layout can never affect it.
export function ConfirmDialog({
  open,
  title = t("Are you sure?"),
  message,
  confirmLabel = t("Confirm"),
  cancelLabel = t("Cancel"),
  icon,
  danger = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (e) => {
      if (e.key === "Escape") onCancel?.();
    };

    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] animate-[confirm-dialog-fadeIn_0.2s_ease-out]"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-[0_24px_64px_rgba(0,0,0,0.25)] animate-[confirm-dialog-scaleIn_0.22s_ease-out]"
      >
        <div className="h-1.5 bg-gradient-to-r from-[#1D4771] via-[#54B6C3] to-[#1D4771]" />

        <div className="p-7 text-center">
          <div
            className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${
              danger
                ? "bg-red-50 text-red-500"
                : "bg-[rgba(84,182,195,0.15)] text-[#1D4771]"
            }`}
          >
            {icon || <AlertTriangle size={26} />}
          </div>

          <h3
            id="confirm-dialog-title"
            className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold text-slate-900 mb-1"
          >
            {title}
          </h3>

          {message && <p className="text-sm text-slate-500">{message}</p>}

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border-2 border-slate-200 cursor-pointer transition-colors hover:bg-slate-50"
            >
              {cancelLabel}
            </button>

            <button
              type="button"
              autoFocus
              onClick={onConfirm}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-white border-none cursor-pointer transition-shadow ${
                danger
                  ? "bg-red-500 shadow-[0_4px_12px_rgba(239,68,68,0.3)] hover:shadow-[0_6px_18px_rgba(239,68,68,0.4)]"
                  : "bg-gradient-to-br from-[#1D4771] to-[#54B6C3] shadow-[0_4px_12px_rgba(29,71,113,0.3)] hover:shadow-[0_6px_20px_rgba(29,71,113,0.4)]"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
