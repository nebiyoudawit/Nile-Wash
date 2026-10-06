import { Shirt, Droplet, Sparkles, AlertCircle } from "lucide-react";
import "./index.css";
import { t } from "../../i18n";

const STATUS_MESSAGES = {
  new:       { label: t("New Order"),  verb: t("Creating the order") },
  washing:   { label: t("In Washing"), verb: t("Starting the wash cycle") },
  ready:     { label: t("Ready"),      verb: t("Marking as ready") },
  delivered: { label: t("Delivered"),  verb: t("Marking as delivered") },
  canceled:  { label: t("Canceled"),   verb: t("Canceling the order") },
};

export function StatusLoadingDialog({
  open,
  fromStatus,
  toStatus,
  orderId,
  error,
  onRetry,
  onDismiss,
}) {
  if (!open) return null;

  const info = STATUS_MESSAGES[toStatus] || { label: toStatus, verb: t("Updating") };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
      onClick={onDismiss}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="
          relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden
          animate-[scaleIn_0.25s_cubic-bezier(0.34,1.56,0.64,1)]
        "
      >
        {/* gradient top bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#1D4771] via-[#54B6C3] to-[#1D4771]" />

        <div className="p-7 text-center">
          {/* laundry machine */}
          <div className="relative mx-auto w-28 h-28 mb-5">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 border-2 border-slate-300 shadow-inner overflow-hidden">
              {/* water */}
              <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-[#54B6C3]/30 to-[#54B6C3]/10">
                <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[washWave_2.2s_ease-in-out_infinite]" />
              </div>

              {/* spinning drum */}
              <div className="absolute inset-3 rounded-full border-4 border-dashed border-[#1D4771]/40 flex items-center justify-center animate-[drumSpin_3s_linear_infinite]">
                <Shirt
                  size={36}
                  strokeWidth={1.5}
                  className="text-[#1D4771] animate-[shimmy_1.5s_ease-in-out_infinite]"
                />
              </div>

              {/* bubbles */}
              <Droplet
                size={10}
                className="status-loading-laundry-machine-icon absolute text-[#54B6C3] animate-[bubble_2s_ease-in_infinite]"
              />
              <Droplet
                size={8}
                className="status-loading-laundry-machine-icon-2 absolute text-[#54B6C3] animate-[bubble_2.4s_ease-in_0.4s_infinite]"
              />
              <Droplet
                size={12}
                className="status-loading-laundry-machine-icon-3 absolute text-[#54B6C3] animate-[bubble_2.6s_ease-in_0.8s_infinite]"
              />
            </div>

            <Sparkles
              size={14}
              className="absolute -top-1 -right-1 text-amber-400 animate-[shimmy_1.8s_ease-in-out_infinite]"
            />
            <Sparkles
              size={10}
              className="absolute -bottom-1 -left-1 text-[#54B6C3] animate-[shimmy_2.2s_ease-in-out_0.3s_infinite]"
            />
          </div>

          {/* text */}
          {error ? (
            <>
              <div className="flex items-center justify-center gap-2 mb-1">
                <AlertCircle size={20} className="text-red-500" />
                <h3 className="text-lg font-bold text-red-600">
                  {t("Couldn't update status")}
                </h3>
              </div>
              <p className="text-sm text-slate-500 mb-5">
                {t(fromStatus)} → {info.label} {t("didn't go through.")}
              </p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-bold text-slate-800 mb-1">
                {info.verb}…
              </h3>
              <p className="text-sm text-slate-500 mb-5">
                {t("Order")}{" "}
                <span className="font-semibold text-slate-700">{orderId}</span>{" "}
                · {t(fromStatus)} → {info.label}
              </p>
            </>
          )}

          {/* progress bar */}
          {!error && (
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-5">
              <div className="h-full bg-gradient-to-r from-[#1D4771] to-[#54B6C3] rounded-full animate-[progress_1.8s_ease-in-out_infinite]" />
            </div>
          )}

          {error ? (
            <div className="flex gap-2 justify-center">
              <button
                onClick={onDismiss}
                className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border-2 border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                {t("Dismiss")}
              </button>
              <button
                onClick={onRetry}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-br from-[#1D4771] to-[#54B6C3] rounded-xl shadow-md hover:shadow-lg transition-shadow"
              >
                {t("Try again")}
              </button>
            </div>
          ) : (
            <p className="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">
              {t("Please wait…")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}