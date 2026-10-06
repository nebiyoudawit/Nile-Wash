import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { printHtml } from "./printDocument";
import { PRINT_CSS } from "./printStyles";
import "./index.css";
import { t } from "../../i18n";

function Row({ label, value, strong }) {
  return (
    <div className={`nw-row ${strong ? "nw-strong" : ""}`}>
      <span className="nw-label">{label}</span>
      <span className="nw-value">{value}</span>
    </div>
  );
}

// The printed receipt. Styled only by PRINT_CSS so preview and paper match.
function Receipt({ data }) {
  return (
    <div className="nw-paper nw-receipt">
      <div className="nw-brand">
        <div className="nw-brand-name">{data.shop.name}</div>
        <div className="nw-brand-line">{data.shop.tagline}</div>
        <div className="nw-brand-line">{data.shop.contact}</div>
      </div>

      <hr className="nw-rule" />

      <div className="nw-title-row">
        <span className="nw-title">{data.title}</span>
        <span className="nw-order-id">{data.orderId}</span>
      </div>

      <hr className="nw-rule-light" />

      {data.meta.map(([label, value]) => (
        <Row key={label} label={label} value={value} />
      ))}

      <Row label={t("Customer")} value={data.customerName || "—"} />

      {data.customerPhone && <Row label={t("Phone")} value={data.customerPhone} />}

      <hr className="nw-rule-light" />

      <div className="nw-heading">{data.itemsHeading}</div>

      {data.lines.map((line, i) => (
        <div key={i} className="nw-item">
          <div className="nw-row">
            <span className="nw-item-name">{line.name}</span>
            <span className="nw-value">{line.amount}</span>
          </div>

          <div className="nw-item-detail">{line.detail}</div>

          {line.note && <div className="nw-item-note">{t("Note:")} {line.note}</div>}
        </div>
      ))}

      <hr className="nw-rule-light" />

      {data.totals.map(([label, value]) => (
        <Row key={label} label={label} value={value} />
      ))}

      <div className="nw-row nw-total">
        <span>{data.total[0]}</span>
        <span>{data.total[1]}</span>
      </div>

      <hr className="nw-rule-light" />

      <div className="nw-heading">{t("Payment")}</div>

      {data.payment.map(([label, value]) => (
        <Row key={label} label={label} value={value} />
      ))}

      <div className="nw-stamp">
        <span>{data.stamp}</span>
      </div>

      {data.signature && (
        <div className="nw-signature">
          <span>{t("Customer signature")}</span>
          <span>{t("Date")}</span>
        </div>
      )}

      <div className="nw-footer">
        {data.footer.map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
    </div>
  );
}

// Small labels pinned to each garment
function GarmentTags({ tags }) {
  return (
    <div className="nw-paper nw-tags">
      {tags.map((tag, i) => (
        <div key={i} className="nw-tag">
          <div className="nw-tag-top">
            <span className="nw-tag-id">{tag.orderId}</span>
            <span className="nw-tag-count">{tag.count}</span>
          </div>

          <div className="nw-tag-item">{tag.item}</div>

          {tag.service && <div className="nw-tag-service">{tag.service}</div>}

          {tag.note && <div className="nw-tag-note">{t("Note:")} {tag.note}</div>}

          <div className="nw-tag-customer">{tag.customer}</div>
        </div>
      ))}
    </div>
  );
}

// One print preview for the whole app. Shows the receipt (and garment tags
// when the order has them) exactly as they will print.
//   receipt: from receiptFromNewOrder / receiptFromDetailOrder / receiptFromPickup
//   tags:    from tagsFromLines (optional)
export function PrintPreview({ receipt, tags = [], onClose }) {
  const [tab, setTab] = useState("receipt");
  const paperRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const hasTags = tags.length > 0;
  const showingTags = hasTags && tab === "tags";

  const handlePrint = () => {
    if (!paperRef.current) return;

    printHtml(
      `${showingTags ? t("Tags") : receipt.title} ${receipt.orderId}`,
      paperRef.current.innerHTML,
    );
  };

  const tabClass = (active) =>
    `px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer border-none transition-colors ${
      active
        ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.12)]"
        : "bg-transparent text-slate-500 hover:text-slate-700"
    }`;

  return createPortal(
    <div
      className="fixed inset-0 z-[2500] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] animate-[print-preview-fadeIn_0.2s_ease-out]"
      onClick={onClose}
    >
      <style>{PRINT_CSS}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("Print preview")}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_64px_rgba(15,23,42,0.3)] animate-[print-preview-rise_0.22s_ease-out]"
      >
        {/* Header */}

        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold text-slate-900">
              {t("Print preview")}
            </h2>

            <p className="truncate text-sm text-slate-500">
              {t("Order")} {receipt.orderId} · {receipt.customerName || t("No name")}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close")}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200"
          >
            <X size={16} />
          </button>
        </div>

        {/* What to print */}

        {hasTags && (
          <div className="shrink-0 border-b border-slate-200 px-6 py-3">
            <div
              role="tablist"
              aria-label={t("What to print")}
              className="inline-flex gap-1 rounded-xl bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!showingTags}
                onClick={() => setTab("receipt")}
                className={tabClass(!showingTags)}
              >
                {t("Receipt")}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={showingTags}
                onClick={() => setTab("tags")}
                className={tabClass(showingTags)}
              >
                {t("Garment tags")} ({tags.length})
              </button>
            </div>
          </div>
        )}

        {/* Paper */}

        <div className="flex-1 overflow-auto bg-slate-100 p-6">
          <div
            ref={paperRef}
            className="mx-auto w-fit max-w-full bg-white shadow-[0_2px_12px_rgba(15,23,42,0.12)]"
          >
            {showingTags ? (
              <GarmentTags tags={tags} />
            ) : (
              <Receipt data={receipt} />
            )}
          </div>
        </div>

        {/* Actions */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
          <p className="text-[0.8125rem] text-slate-500">
            {showingTags
              ? t("One tag per piece.")
              : t("Sized for an 80 mm receipt printer.")}
          </p>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
            >
              {t("Close")}
            </button>

            <button
              type="button"
              autoFocus
              onClick={handlePrint}
              className="flex cursor-pointer items-center gap-2 rounded-xl border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(29,71,113,0.3)] transition-shadow hover:shadow-[0_6px_20px_rgba(29,71,113,0.4)]"
            >
              <Printer size={15} />
              {showingTags ? t("Print tags") : t("Print receipt")}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
