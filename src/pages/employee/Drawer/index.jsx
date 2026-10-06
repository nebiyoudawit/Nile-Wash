import { useEffect, useState } from "react";
import {
  Banknote,
  CreditCard,
  Smartphone,
  Building2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Wallet,
  Receipt,
  Clock,
  CheckCircle,
  Copy,
} from "lucide-react";

import boa from "../../../assets/bank logos/boa.png";
import cbeLogo from "../../../assets/bank logos/cbe.png";
import zemenLogo from "../../../assets/bank logos/zemen.png";
import dashenLogo from "../../../assets/bank logos/dashen.png";
import telebirrLogo from "../../../assets/bank logos/tele.png";
import { useAuth } from "../../../auth/authContext";
import { useAppData } from "../../../data/appDataContext";
import { closeDrawer, getDrawerToday, openDrawer } from "../../../data/api";
import "./index.css";
import { t } from "../../../i18n";

const PAYMENT_METHODS = [
  {
    key: "cash",
    label: t("Cash"),
    icon: Banknote,
    color: "#2596BE",
    bg: "#f0fdf4",
  },
  {
    key: "telebirr",
    label: t("Telebirr"),
    icon: Smartphone,
    logo: telebirrLogo,
    color: "#8b5cf6",
    bg: "#f5f3ff",
  },
  {
    key: "cbe",
    label: t("CBE Birr"),
    icon: Building2,
    logo: cbeLogo,
    color: "#C79E70",
    bg: "#eff6ff",
  },
  {
    key: "zemen",
    label: t("Zemen Bank"),
    icon: Building2,
    logo: zemenLogo,
    color: "#EC1C25",
    bg: "#fffbeb",
  },
  {
    key: "dashen",
    label: t("Dashen Bank"),
    icon: Building2,
    logo: dashenLogo,
    color: "#162365",
    bg: "#f0f9ff",
  },
  {
    key: "abyssinia",
    label: t("Abyssinia"),
    icon: Building2,
    logo: boa,
    color: "#EFAD14",
    bg: "#fdf4ff",
  },
];

// Which logo and colours go with each of the shop's accounts, by name
const METHOD_KEY = {
  Telebirr: "telebirr",
  "CBE Birr": "cbe",
  "Zemen Bank": "zemen",
  "Dashen Bank": "dashen",
  Abyssinia: "abyssinia",
};

const keyFor = (accountName) => METHOD_KEY[accountName] || "bank";

// Used for an account that has no logo of its own
const OTHER_BANK = {
  key: "bank",
  label: t("Bank"),
  icon: Building2,
  color: "#475569",
  bg: "#f1f5f9",
};

const EMPTY_DAY = { opened: false, openingBalance: 0, payments: [] };

const clock = (iso) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function MethodIcon({ item, size = 16 }) {
  if (item.logo) {
    return (
      <img
        src={item.logo}
        alt={item.label}
        className="drawer-img"
      />
    );
  }
  const Icon = item.icon;
  return <Icon size={size} style={{ color: item.color }} />;
}

function MethodIconBox({ item, boxSize = 34, iconSize = 16, className = "" }) {
  const hasLogo = Boolean(item.logo);
  return (
    <div
      className={`flex items-center justify-center flex-shrink-0 ${className}`}
      style={{
        width: boxSize,
        height: boxSize,
        background: hasLogo ? "transparent" : item.bg,
        borderRadius: hasLogo ? 0 : 10,
      }}
    >
      <MethodIcon item={item} size={iconSize} />
    </div>
  );
}

export function Drawer() {
  const { token } = useAuth();
  const { accounts } = useAppData();

  // Today's opening balance and payments, from the server
  const [day, setDay] = useState(EMPTY_DAY);
  const [error, setError] = useState("");
  const [openingInput, setOpeningInput] = useState("");

  useEffect(() => {
    getDrawerToday(token)
      .then(setDay)
      .catch((err) => setError(t(err.message)));
  }, [token]);

  const [countInput, setCountInput] = useState("");

  // The opening cash is carried over from the last count; a number is only
  // typed on the very first day
  const handleOpenDrawer = async () => {
    setError("");

    try {
      setDay(
        await openDrawer(token, day.firstDay ? Number(openingInput) : undefined),
      );
    } catch (err) {
      setError(t(err.message));
    }
  };

  // Closes whichever day is still open: today's, or one left open earlier
  const handleCloseDrawer = async () => {
    setError("");

    try {
      setDay(await closeDrawer(token, Number(countInput)));
      setCountInput("");
    } catch (err) {
      setError(t(err.message));
    }
  };

  // The day waiting to be counted, if any
  const openDay = day.pendingClose || (day.opened && !day.reconciled ? day : null);

  const OPENING_CASH = day.openingBalance;

  const transactions = day.payments.map((payment) => ({
    id: `TXN-${String(payment.id).padStart(3, "0")}`,
    time: clock(payment.createdAt),
    orderId: payment.orderCode,
    method: payment.method === "CASH" ? "cash" : keyFor(payment.accountName),
    amount: payment.amount,
  }));

  // The shop's own accounts, dressed with their logo and colours
  const PAYMENT_ACCOUNTS = accounts.map((account) => ({
    ...(PAYMENT_METHODS.find((p) => p.key === keyFor(account.name)) || OTHER_BANK),
    method: account.name,
    label: account.name,
    value: account.number,
    name: account.holderName,
  }));

  const [currentPage, setCurrentPage] = useState(1);
  const [copiedKey, setCopiedKey] = useState(null);
  const itemsPerPage = 5;

  const handleCopy = (value, key) => {
    const textArea = document.createElement("textarea");
    textArea.value = value.replace(/\s/g, "");
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand("copy");
      textArea.remove();
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      console.error("Failed to copy");
      textArea.remove();
    }
  };

  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const todayTotal = transactions.reduce((s, t) => s + t.amount, 0);
  const cashTotal = transactions
    .filter((t) => t.method === "cash")
    .reduce((s, t) => s + t.amount, 0);
  // Opening + cash collected − cash the owner took out
  const expectedCash = day.expectedCash ?? OPENING_CASH + cashTotal;

  const breakdown = [...PAYMENT_METHODS, OTHER_BANK].map((pm) => {
    const txns = transactions.filter((t) => t.method === pm.key);
    return {
      ...pm,
      count: txns.length,
      total: txns.reduce((s, t) => s + t.amount, 0),
    };
  }).filter((pm) => pm.count > 0);

  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const paginated = transactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const methodMeta = (key) =>
    PAYMENT_METHODS.find((p) => p.key === key) || OTHER_BANK;

  return (
    <div className="font-['Inter',sans-serif] animate-[drawer-fadeIn_0.5s_ease-out] w-full max-w-full overflow-x-hidden">

      {/* ── Header ── */}
      <div className="mb-6 sm:mb-8">
        <h1 className="drawer-title font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl lg:text-4xl font-extrabold mb-1.5 tracking-[-0.02em]">
          {t("Drawer")}
        </h1>
        <div className="flex items-center gap-2 text-slate-500 text-sm sm:text-[0.9375rem]">
          <Clock size={16} className="text-[#54B6C3] flex-shrink-0" />
          <span>{dateStr}</span>
        </div>
      </div>

      {error && (
        <p className="mb-5 rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}

      {/* Opening: once a day, with the cash carried over from the last count */}
      {!day.opened && !day.pendingClose && !error && (
        <div className="mb-6 flex flex-wrap items-end gap-3 rounded-[20px] border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900">
              {t("Today's drawer isn't open yet")}
            </p>
            <p className="text-sm text-slate-600">
              {day.firstDay
                ? t("Count the cash in the drawer and enter it to start the first day.")
                : t("It opens with {amount} Birr, carried over from the last count.", { amount: (day.nextOpening ?? 0).toLocaleString() })}
            </p>
          </div>

          {day.firstDay && (
            <input
              id="drawer-opening-balance"
              type="number"
              min="0"
              placeholder={t("Opening cash (Birr)")}
              value={openingInput}
              onChange={(e) => setOpeningInput(e.target.value)}
              className="w-48 rounded-[10px] border-2 border-slate-200 bg-white px-4 py-2.5 text-[0.9375rem] focus:border-[#54B6C3] focus:outline-none"
            />
          )}

          <button
            type="button"
            onClick={handleOpenDrawer}
            disabled={day.firstDay && openingInput === ""}
            className="cursor-pointer rounded-[10px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-2.5 text-[0.9375rem] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("Open drawer")}
          </button>
        </div>
      )}

      {/* Closing: count the cash for the day that is still open */}
      {openDay && (
        <div
          className={`mb-6 flex flex-wrap items-end gap-3 rounded-[20px] border p-4 sm:p-5 ${
            day.pendingClose
              ? "border-rose-200 bg-rose-50"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="min-w-0 flex-1">
            <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900">
              {day.pendingClose
                ? t("The drawer for {date} was never closed", { date: openDay.date })
                : t("Close today's drawer")}
            </p>
            <p className="text-sm text-slate-600">
              {t("Count the cash and enter it. It should be")}{" "}
              {openDay.expectedCash.toLocaleString()} {t("Birr")}
              {day.pendingClose ? t(", and today can't open until this is done.") : "."}
            </p>
          </div>

          <input
            id="drawer-counted-cash"
            type="number"
            min="0"
            placeholder={t("Counted cash (Birr)")}
            value={countInput}
            onChange={(e) => setCountInput(e.target.value)}
            className="w-48 rounded-[10px] border-2 border-slate-200 bg-white px-4 py-2.5 text-[0.9375rem] focus:border-[#54B6C3] focus:outline-none"
          />

          <button
            type="button"
            onClick={handleCloseDrawer}
            disabled={countInput === ""}
            className="cursor-pointer rounded-[10px] border-none bg-gradient-to-br from-emerald-500 to-emerald-600 px-5 py-2.5 text-[0.9375rem] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("Close drawer")}
          </button>
        </div>
      )}

      {day.reconciled && (
        <p className="mb-6 rounded-[10px] border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
          {t("Today's drawer is closed. Counted {amount} Birr", {
            amount: (day.countedCash ?? 0).toLocaleString(),
          })}
          {day.difference === 0
            ? t(", which matches.")
            : t(day.difference > 0 ? ", {amount} Birr over." : ", {amount} Birr short.", {
                amount: Math.abs(day.difference).toLocaleString(),
              })}
        </p>
      )}

      {/* ── Top summary strip ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {[
          {
            label: t("Total Transactions"),
            value: transactions.length,
            icon: Receipt,
            iconColor: "#1D4771",
            bg: "rgba(29,71,113,0.08)",
          },
          {
            label: t("Today's Revenue"),
            value: `${todayTotal.toLocaleString()} ${t("Birr")}`,
            icon: TrendingUp,
            iconColor: "#10b981",
            bg: "rgba(16,185,129,0.08)",
          },
          {
            label: t("Cash Collected"),
            value: `${cashTotal.toLocaleString()} ${t("Birr")}`,
            icon: Banknote,
            iconColor: "#f59e0b",
            bg: "rgba(245,158,11,0.08)",
          },
          {
            label: t("Expected in Drawer"),
            value: `${expectedCash.toLocaleString()} ${t("Birr")}`,
            icon: Wallet,
            iconColor: "#54B6C3",
            bg: "rgba(84,182,195,0.08)",
          },
        ].map(({ label, value, icon: Icon, iconColor, bg }, i) => (
          <div
            key={label}
            className="bg-white rounded-[20px] border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-6 flex items-center gap-3 sm:gap-4 animate-[drawer-slideUp_0.5s_ease-out_backwards]"
            style={{ animationDelay: `${i * 0.07}s` }}
          >
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center flex-shrink-0"
              style={{ background: bg }}
            >
              <Icon size={20} className="sm:hidden" style={{ color: iconColor }} />
              <Icon size={22} className="hidden sm:block" style={{ color: iconColor }} />
            </div>
            <div className="min-w-0">
              <p className="text-[0.6875rem] sm:text-xs font-semibold text-slate-400 uppercase tracking-[0.06em] mb-0.5">
                {label}
              </p>
              <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base sm:text-[1.375rem] text-slate-900 leading-tight truncate">
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main content: left + right columns ── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-4 sm:gap-6 items-start">
        {/* ── Left column ── */}
        <div className="flex flex-col gap-4 sm:gap-6 min-w-0">
          {/* ── Transactions Table ── */}
          <div className="bg-white rounded-[20px] border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[drawer-slideUp_0.5s_ease-out_0.28s_backwards]">
            <div className="px-4 sm:px-6 pt-5 sm:pt-6 pb-4 sm:pb-5 border-b border-slate-100 flex flex-wrap justify-between items-center gap-2">
              <div className="min-w-0">
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base sm:text-lg text-slate-900 mb-0.5">
                  {t("Today's Transactions")}
                </h2>
                <p className="text-xs sm:text-[0.8125rem] text-slate-400">
                  {transactions.length} {t("payments recorded")}
                </p>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-[100px] flex-shrink-0">
                <CheckCircle size={14} className="text-emerald-500" />
                <span className="text-xs sm:text-[0.8125rem] font-semibold text-emerald-500">
                  {t("Live")}
                </span>
              </div>
            </div>

            {/* Mobile: card layout */}
            <div className="md:hidden">
              {paginated.map((txn) => {
                const m = methodMeta(txn.method);
                return (
                  <div
                    key={txn.id}
                    className="px-4 py-3.5 border-b border-slate-100 last:border-b-0 flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                      <Clock size={14} className="text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-sm">
                          {txn.orderId}
                        </span>
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-emerald-500 text-sm whitespace-nowrap">
                          {txn.amount.toLocaleString()}
                          <span className="font-medium text-[0.7rem] text-slate-400 ml-1">
                            {t("Birr")}
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] font-semibold text-slate-500 text-xs">
                          {txn.time}
                        </span>
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[100px] text-[0.65rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap"
                          style={{ background: m.bg, color: m.color }}
                        >
                          <MethodIconBox
                            item={m}
                            boxSize={12}
                            iconSize={10}
                          />
                          {m.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop: table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                      {t("Time")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                      {t("Order ID")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                      {t("Payment Method")}
                    </th>
                    <th className="px-5 py-3.5 text-right text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                      {t("Amount")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((txn) => {
                    const m = methodMeta(txn.method);
                    return (
                      <tr
                        key={txn.id}
                        className="transition-colors duration-150 hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle">
                          <div className="flex items-center gap-2">
                            <div className="w-[30px] h-[30px] rounded-lg bg-slate-100 flex items-center justify-center">
                              <Clock size={14} className="text-slate-400" />
                            </div>
                            <span className="font-['Plus_Jakarta_Sans',sans-serif] font-semibold text-slate-700">
                              {txn.time}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle">
                          <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900">
                            {txn.orderId}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle">
                          <span
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[100px] text-xs font-bold uppercase tracking-[0.05em] whitespace-nowrap"
                            style={{ background: m.bg, color: m.color }}
                          >
                            <MethodIconBox
                              item={m}
                              boxSize={14}
                              iconSize={12}
                            />
                            {m.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right text-[0.9375rem] border-b border-slate-100 align-middle">
                          <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-emerald-500 text-base">
                            {txn.amount.toLocaleString()}
                            <span className="font-medium text-[0.8rem] text-slate-400 ml-1">
                              {t("Birr")}
                            </span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 border-t border-slate-100">
              <p className="text-xs sm:text-[0.8125rem] text-slate-400 text-center sm:text-left">
                {t("Showing")}{" "}
                <strong className="text-slate-700">
                  {Math.min(
                    (currentPage - 1) * itemsPerPage + 1,
                    transactions.length,
                  )}
                </strong>
                –
                <strong className="text-slate-700">
                  {Math.min(currentPage * itemsPerPage, transactions.length)}
                </strong>{" "}
                {t("of")}{" "}
                <strong className="text-slate-700">
                  {transactions.length}
                </strong>
              </p>
              <div className="flex items-center justify-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => p - 1)}
                  disabled={currentPage === 1}
                  className="w-8 h-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-lg border-none cursor-pointer font-semibold text-sm transition-all duration-150 font-['Inter',sans-serif] ${
                        currentPage === page
                          ? "text-white"
                          : "bg-transparent text-slate-500 hover:bg-slate-50"
                      }`}
                      style={
                        currentPage === page
                          ? {
                              background:
                                "linear-gradient(135deg,#1D4771,#54B6C3)",
                            }
                          : undefined
                      }
                    >
                      {page}
                    </button>
                  ),
                )}
                <button
                  onClick={() => setCurrentPage((p) => p + 1)}
                  disabled={currentPage === totalPages}
                  className="w-8 h-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* ── Payment Accounts ── */}
          <div className="bg-white rounded-[20px] border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden animate-[drawer-slideUp_0.5s_ease-out_0.35s_backwards]">
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100">
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base sm:text-lg text-slate-900 mb-0.5">
                {t("Payment Accounts")}
              </h2>
              <p className="text-xs sm:text-[0.8125rem] text-slate-400">
                {t("Show customers where to send payments")}
              </p>
            </div>
            <div className="p-2 sm:p-3.5">
              {PAYMENT_ACCOUNTS.map((acct) => {
                const isCopied = copiedKey === acct.method;
                return (
                  <div
                    key={acct.method}
                    className="flex items-center gap-2.5 sm:gap-3 px-2 sm:px-2.5 py-3 sm:py-3.5 border-b border-slate-100 last:border-b-0"
                  >
                    <MethodIconBox
                      item={acct}
                      boxSize={36}
                      iconSize={16}
                      className="rounded-[10px] sm:!w-[38px] sm:!h-[38px]"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-[0.65rem] sm:text-xs font-bold uppercase tracking-[0.05em] mb-0.5"
                        style={{ color: acct.color }}
                      >
                        {acct.label}
                      </p>
                      <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-sm sm:text-[0.9375rem] tracking-[0.03em] truncate">
                        {acct.value}
                      </p>
                      <p className="text-[0.65rem] sm:text-xs text-slate-400 mt-0.5 truncate">
                        {acct.name}
                      </p>
                    </div>
                    <button
                      onClick={() => handleCopy(acct.value, acct.method)}
                      className="flex-shrink-0 py-1.5 px-2.5 sm:px-3 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1 transition-all duration-200 whitespace-nowrap"
                      style={{
                        border: `1.5px solid ${isCopied ? acct.color : "#e2e8f0"}`,
                        background: isCopied ? acct.bg : "white",
                        color: isCopied ? acct.color : "#94a3b8",
                      }}
                    >
                      <Copy size={12} />
                      <span className="hidden xs:inline">
                        {isCopied ? t("Copied!") : t("Copy")}
                      </span>
                      <span className="xs:hidden">
                        {isCopied ? "✓" : t("Copy")}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Right column ── */}
        <div className="flex flex-col gap-4 sm:gap-6 min-w-0">
          {/* Payment Breakdown */}
          <div className="bg-white rounded-[20px] border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[drawer-slideUp_0.5s_ease-out_0.35s_backwards]">
            <div className="px-4 sm:px-6 pt-5 sm:pt-6 pb-3 sm:pb-4 border-b border-slate-100">
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base sm:text-lg text-slate-900 mb-0.5">
                {t("Payment Breakdown")}
              </h2>
              <p className="text-xs sm:text-[0.8125rem] text-slate-400">
                {t("By payment method")}
              </p>
            </div>

            <div className="p-2.5 sm:p-3">
              {/* Column headers */}
              <div className="hidden sm:grid grid-cols-[1fr_auto_auto] gap-2 px-2 pb-1 mb-1">
                <span className="text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.06em]">
                  {t("Method")}
                </span>
                <span className="text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.06em] text-center min-w-[36px]">
                  {t("Txns")}
                </span>
                <span className="text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.06em] text-right min-w-[80px]">
                  {t("Total")}
                </span>
              </div>

              {breakdown.map((pm) => (
                <div
                  key={pm.key}
                  className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto] gap-2 sm:gap-3 items-center px-3 sm:px-5 py-3 sm:py-4 rounded-xl transition-colors duration-150 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MethodIconBox
                      item={pm}
                      boxSize={30}
                      iconSize={14}
                      className="rounded-[10px] sm:!w-[34px] sm:!h-[34px]"
                    />
                    <span className="font-semibold text-slate-700 text-sm sm:text-[0.9375rem] truncate">
                      {pm.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-end sm:justify-center gap-1.5 sm:min-w-[36px]">
                    <span className="sm:hidden text-xs text-slate-400">{t("Txns:")}</span>
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-500 text-sm sm:text-[0.9375rem]">
                      {pm.count}
                    </span>
                  </div>
                  <span
                    className="hidden sm:block font-['Plus_Jakarta_Sans',sans-serif] font-bold text-right min-w-[80px] text-[0.9375rem]"
                    style={{ color: pm.color }}
                  >
                    {pm.total.toLocaleString()}
                  </span>
                  {/* Mobile: show total inline below */}
                  <span
                    className="sm:hidden col-span-2 text-right font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm -mt-1"
                    style={{ color: pm.color }}
                  >
                    {pm.total.toLocaleString()} {t("Birr")}
                  </span>
                </div>
              ))}

              {/* Total row */}
              <div className="mt-2 px-3 sm:px-2 pt-3 sm:pt-3.5 pb-2 border-t-2 border-slate-200 grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto] gap-2 sm:gap-3 items-center">
                <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-sm sm:text-[0.9375rem]">
                  {t("Total")}
                </span>
                <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-center text-sm sm:text-[0.9375rem]">
                  {transactions.length}
                </span>
                <span className="hidden sm:block font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-slate-900 text-right min-w-[80px] text-[0.9375rem]">
                  {todayTotal.toLocaleString()}
                </span>
                <span className="sm:hidden col-span-2 text-right font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-slate-900 text-sm -mt-1">
                  {todayTotal.toLocaleString()} {t("Birr")}
                </span>
              </div>
            </div>
          </div>

          {/* Cash Summary */}
          <div className="bg-white rounded-[20px] border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden animate-[drawer-slideUp_0.5s_ease-out_0.42s_backwards]">
            {/* Header bar */}
            <div className="drawer-header-bar px-4 sm:px-6 py-4 sm:py-5 flex items-center gap-3">
              <div className="drawer-header-bar-div w-9 h-9 sm:w-[38px] sm:h-[38px] rounded-[10px] flex items-center justify-center flex-shrink-0">
                <Wallet size={18} className="text-[#54B6C3] sm:hidden" />
                <Wallet size={20} className="text-[#54B6C3] hidden sm:block" />
              </div>
              <div className="min-w-0">
                <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-white text-sm sm:text-base">
                  {t("Cash Summary")}
                </p>
                <p className="text-[0.65rem] sm:text-xs text-white/55">
                  {t("End of day estimate")}
                </p>
              </div>
            </div>

            <div className="px-4 sm:px-6 py-4 sm:py-5 flex flex-col gap-0">
              {[
                {
                  label: t("Opening Balance"),
                  value: OPENING_CASH,
                  color: "#475569",
                  bold: false,
                },
                {
                  label: t("Cash Collected"),
                  value: `+ ${cashTotal.toLocaleString()}`,
                  color: "#10b981",
                  bold: false,
                },
              ].map(({ label, value, color, bold }) => (
                <div
                  key={label}
                  className="flex justify-between items-center py-2.5 sm:py-3 border-b border-dashed border-slate-200 gap-2"
                >
                  <span className="text-slate-500 text-sm sm:text-[0.9375rem]">
                    {label}
                  </span>
                  <span
                    className={`font-['Plus_Jakarta_Sans',sans-serif] ${bold ? "font-extrabold" : "font-semibold"} text-sm sm:text-[0.9375rem] text-right`}
                    style={{ color }}
                  >
                    {typeof value === "number"
                      ? `${value.toLocaleString()} ${t("Birr")}`
                      : `${value} ${t("Birr")}`}
                  </span>
                </div>
              ))}

              {/* Expected total */}
              <div className="drawer-expected-total flex justify-between items-center px-3.5 sm:px-5 py-3 sm:py-[1.125rem] mt-3 rounded-[14px] gap-3">
                <div className="min-w-0">
                  <p className="text-[0.65rem] sm:text-xs font-bold text-[#1D4771] uppercase tracking-[0.06em] mb-0.5">
                    {t("Expected in Drawer")}
                  </p>
                  <p className="text-[0.65rem] sm:text-xs text-slate-400">
                    {t("Opening + cash collected")}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-lg sm:text-2xl text-[#1D4771] leading-tight">
                    {expectedCash.toLocaleString()}
                  </p>
                  <p className="text-[0.65rem] sm:text-xs text-slate-500 font-semibold">
                    {t("Birr")}
                  </p>
                </div>
              </div>

              {/* Today's total revenue */}
              <div className="drawer-today-s-total flex justify-between items-center px-3.5 sm:px-5 py-3 sm:py-[1.125rem] mt-3 rounded-[14px] gap-3">
                <div className="min-w-0">
                  <p className="text-[0.65rem] sm:text-xs font-bold text-emerald-600 uppercase tracking-[0.06em] mb-0.5">
                    {t("Today's Total Revenue")}
                  </p>
                  <p className="text-[0.65rem] sm:text-xs text-slate-400">
                    {t("All payment methods")}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-lg sm:text-2xl text-emerald-500 leading-tight">
                    {todayTotal.toLocaleString()}
                  </p>
                  <p className="text-[0.65rem] sm:text-xs text-slate-500 font-semibold">
                    {t("Birr")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}