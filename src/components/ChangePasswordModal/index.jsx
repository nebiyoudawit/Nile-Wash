import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle, KeyRound } from "lucide-react";
import { useAuth } from "../../auth/authContext";
import { changePassword } from "../../data/api";
import { t } from "../../i18n";

const MIN_PASSWORD = 8;

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm text-slate-900 outline-none transition-colors focus:border-[#54B6C3]";

// Lets the signed-in user pick a new password. Opened from the user menu.
// Rendered on <body>, like ConfirmDialog, so page layout can never affect it.
export function ChangePasswordModal({ open, onClose }) {
  if (!open) return null;

  return <ChangePasswordForm onClose={onClose} />;
}

function ChangePasswordForm({ onClose }) {
  const { token } = useAuth();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (next.length < MIN_PASSWORD) {
      return setError(t("The new password must be at least {n} characters.", { n: MIN_PASSWORD }));
    }
    if (next !== repeat) {
      return setError(t("The two new passwords don't match."));
    }

    setError("");
    setSaving(true);

    try {
      await changePassword(token, current, next);
      setDone(true);
    } catch (err) {
      setError(t(err.message));
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-[0_24px_64px_rgba(0,0,0,0.25)]"
      >
        <div className="h-1.5 bg-gradient-to-r from-[#1D4771] via-[#54B6C3] to-[#1D4771]" />

        <div className="p-7">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(84,182,195,0.15)] text-[#1D4771]">
            {done ? <CheckCircle size={26} /> : <KeyRound size={26} />}
          </div>

          <h3
            id="change-password-title"
            className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold text-slate-900 mb-1 text-center"
          >
            {done ? t("Password changed") : t("Change password")}
          </h3>

          {done ? (
            <>
              <p className="text-sm text-slate-500 text-center">
                {t("Use the new password the next time you sign in.")}
              </p>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                className="mt-6 w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-white border-none cursor-pointer bg-gradient-to-br from-[#1D4771] to-[#54B6C3] shadow-[0_4px_12px_rgba(29,71,113,0.3)]"
              >
                {t("Done")}
              </button>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
              <label className="text-xs font-semibold text-slate-600">
                {t("Current password")}
                <input
                  type="password"
                  autoFocus
                  required
                  autoComplete="current-password"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  className={`${INPUT_CLASS} mt-1`}
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                {t("New password")}
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={next}
                  onChange={(e) => setNext(e.target.value)}
                  className={`${INPUT_CLASS} mt-1`}
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                {t("Repeat new password")}
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={repeat}
                  onChange={(e) => setRepeat(e.target.value)}
                  className={`${INPUT_CLASS} mt-1`}
                />
              </label>

              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border-2 border-slate-200 cursor-pointer transition-colors hover:bg-slate-50"
                >
                  {t("Cancel")}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white border-none cursor-pointer bg-gradient-to-br from-[#1D4771] to-[#54B6C3] shadow-[0_4px_12px_rgba(29,71,113,0.3)] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? t("Saving...") : t("Save")}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
