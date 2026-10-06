// One stylesheet for everything that gets printed. The on-screen preview
// and the printed page both use it, so what you see is what prints.
// Black on white only: thermal and laser printers render it the same.

export const PRINT_CSS = `
.nw-paper, .nw-paper * { box-sizing: border-box; margin: 0; padding: 0; }

.nw-paper {
  font-family: "Inter", "Segoe UI", "Noto Sans Ethiopic", "Nyala", Arial, Helvetica, sans-serif;
  font-size: 11px;
  line-height: 1.45;
  color: #000;
  background: #fff;
  font-variant-numeric: tabular-nums;
}

/* ── Receipt (80mm roll; also fine centred on A4) ── */
.nw-receipt { width: 72mm; padding: 5mm 4mm; margin: 0 auto; }

.nw-brand { text-align: center; }
.nw-brand-name { font-size: 18px; font-weight: 800; letter-spacing: 0.22em; }
.nw-brand-line { font-size: 9.5px; color: #333; }

.nw-rule { border: 0; border-top: 1px solid #000; margin: 3mm 0; }
.nw-rule-light { border: 0; border-top: 1px dashed #777; margin: 2.5mm 0; }

.nw-title-row { display: flex; justify-content: space-between; align-items: baseline; }
.nw-title { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
.nw-order-id { font-size: 15px; font-weight: 800; }

.nw-row { display: flex; justify-content: space-between; gap: 3mm; }
.nw-row + .nw-row { margin-top: 0.6mm; }
.nw-label { color: #333; }
.nw-value { text-align: right; font-weight: 600; }

.nw-heading { font-size: 8.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #333; margin-bottom: 1.2mm; }

.nw-item + .nw-item { margin-top: 1.8mm; }
.nw-item-name { font-weight: 700; }
.nw-item-detail { font-size: 9.5px; color: #333; }
.nw-item-note { font-size: 9.5px; font-style: italic; }

.nw-total { font-size: 14px; font-weight: 800; margin-top: 1.5mm; padding-top: 1.5mm; border-top: 1px solid #000; }
.nw-strong .nw-label, .nw-strong .nw-value { font-weight: 800; color: #000; }

.nw-stamp { margin-top: 3mm; text-align: center; }
.nw-stamp span { display: inline-block; border: 1.5px solid #000; padding: 1mm 4mm; font-size: 10px; font-weight: 800; letter-spacing: 0.16em; }

.nw-signature { margin-top: 9mm; border-top: 1px solid #000; padding-top: 1mm; font-size: 9px; color: #333; display: flex; justify-content: space-between; }

.nw-footer { margin-top: 4mm; text-align: center; font-size: 9.5px; color: #333; }

/* ── Garment tags (one per piece) ── */
.nw-tags { display: flex; flex-wrap: wrap; gap: 2mm; padding: 3mm; }
.nw-tag { width: 58mm; border: 1px solid #000; border-radius: 1.5mm; padding: 2mm 2.5mm; break-inside: avoid; page-break-inside: avoid; }
.nw-tag-top { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #000; padding-bottom: 1mm; margin-bottom: 1mm; }
.nw-tag-id { font-size: 12px; font-weight: 800; letter-spacing: 0.06em; }
.nw-tag-count { font-size: 9.5px; font-weight: 600; }
.nw-tag-item { font-size: 13px; font-weight: 800; }
.nw-tag-service { font-size: 9.5px; color: #333; }
.nw-tag-note { font-size: 9.5px; font-style: italic; margin-top: 0.8mm; }
.nw-tag-customer { font-size: 9.5px; margin-top: 1mm; padding-top: 1mm; border-top: 1px dashed #777; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

@media print {
  @page { margin: 5mm; }
  html, body { margin: 0; padding: 0; background: #fff; }
  .nw-receipt { margin: 0; }
  .nw-tags { padding: 0; }
}
`;
