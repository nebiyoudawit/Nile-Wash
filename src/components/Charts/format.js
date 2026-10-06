// Colours and number/date wording shared by the charts and the pages that use them

import { t } from "../../i18n";

export const NAVY = "#1D4771";
export const TEAL = "#2f93a1";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// 12450 -> "12,450 Br"
export const formatBirr = (value) => `${Math.round(value || 0).toLocaleString()} ${t("Br")}`;

// Short form for chart axes: 12450 -> "12.5K"
export const shortNumber = (value) =>
  value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}K` : String(value);

// "2026-10-05" -> "Oct 5", and a month key "2026-10" -> "Oct 2026"
export const dayLabel = (key) => {
  const [year, month, day] = key.split("-").map(Number);

  return day ? `${t(MONTHS[month - 1])} ${day}` : `${t(MONTHS[month - 1])} ${year}`;
};
