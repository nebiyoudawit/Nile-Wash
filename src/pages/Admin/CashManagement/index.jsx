import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Wallet,
  CreditCard,
  Clock,
  ChevronDown,
  Edit2,
  Save,
  X,
} from "lucide-react";
import { useAuth } from "../../../auth/authContext";
import { useAppData } from "../../../data/appDataContext";
import {
  closeDrawer,
  getDrawerDays,
  getDrawerToday,
  takeCashOut,
} from "../../../data/api";
import {
  amountOwed,
  dayFromToday,
  isOpenOrder,
} from "../../../utils/orderHelpers";
import "./index.css";
import { t } from "../../../i18n";

const EMPTY_DAY = {
  opened: false,
  openingBalance: 0,
  countedCash: null,
  reconciled: false,
  cashIn: 0,
  transferTotal: 0,
  total: 0,
  withdrawals: [],
  withdrawalTotal: 0,
  expectedCash: 0,
  difference: null,
};

// "Mon, Oct 5" from "2026-10-05"
const dayLabel = (day) => {
  const [y, m, d] = day.split("-").map(Number);

  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

const sumOf = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

export function CashManagement() {
  const [view, setView] = useState("daily"); // daily | weekly | monthly
  const { token } = useAuth();
  const { orders } = useAppData();

  // Today's drawer and the last 28 days, from the server
  const [today, setToday] = useState(EMPTY_DAY);
  const [days, setDays] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      Promise.all([
        getDrawerToday(token),
        getDrawerDays(token, dayFromToday(-27), dayFromToday(0)),
      ]).then(([day, history]) => {
        setToday(day);
        setDays(history);
      }),
    [token],
  );

  useEffect(() => {
    load().catch((err) => setError(t(err.message)));
  }, [load]);

  // Orders due today (or late) that still owe money
  const todayIso = dayFromToday(0);
  const dueOrders = orders.filter(
    (o) => isOpenOrder(o) && o.dueDate && o.dueDate <= todayIso,
  );

  const dailyData = {
    openingBalance: today.openingBalance,
    // What is still to collect from orders due by today, plus what came in today
    expectedIncome: sumOf(dueOrders.map((o) => ({ owed: amountOwed(o) })), "owed") + today.total,
    actualEarnings: today.total,
    cashCollected: today.cashIn,
    onlinePayments: today.transferTotal,
    outstandingOrders: dueOrders
      .filter((o) => amountOwed(o) > 0)
      .map((o) => ({ id: o.id, customer: o.customer, due: amountOwed(o) })),
    endOfDayCounted: today.countedCash ?? 0,
    // Counted cash minus expected cash, once the drawer is closed
    difference: today.difference ?? 0,
    reconciled: today.reconciled,
  };

  // Today's income against what was expected from orders due
  const incomeDifference = dailyData.actualEarnings - dailyData.expectedIncome;

  const [, setEditingCounted] = useState(false);
  const [countedAmount, setCountedAmount] = useState("");

  // "Take cash out" form
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawNote, setWithdrawNote] = useState("");

  // Sends one change to the server and shows its message if it is refused
  const save = async (action) => {
    setError("");

    try {
      setToday(await action());
      await load();
    } catch (err) {
      setError(t(err.message));
    }
  };

  const handleTakeCashOut = async () => {
    if (!withdrawAmount) return;

    await save(() => takeCashOut(token, Number(withdrawAmount), withdrawNote));
    setWithdrawAmount("");
    setWithdrawNote("");
  };

  const handleReconcile = async () => {
    if (!countedAmount) return;

    await save(() => closeDrawer(token, Number(countedAmount)));
    setEditingCounted(false);
  };

  // Last 7 days, newest first
  const WEEKLY_DATA = days.slice(0, 7).map((day) => ({
    date: dayLabel(day.date),
    opening: day.openingBalance,
    collected: day.cashIn,
    online: day.transferTotal,
    total: day.total,
  }));

  // Last 28 days in four blocks of 7, newest first
  const MONTHLY_DATA = [0, 1, 2, 3]
    .map((block) => days.slice(block * 7, block * 7 + 7))
    .filter((block) => block.length > 0)
    .map((block) => ({
      week: `${dayLabel(block[block.length - 1].date)} – ${dayLabel(block[0].date)}`,
      // What the drawer started with on the first day of the block
      opening: block[block.length - 1].openingBalance,
      collected: sumOf(block, "cashIn"),
      online: sumOf(block, "transferTotal"),
      total: sumOf(block, "total"),
    }));

  // Opening + cash collected − cash taken out, worked out by the server
  const expectedCash = today.expectedCash;

  return (
    <div className="cash-management-page">
      {/* Header */}
      <div className="cash-management-header">
        <h1 className="cash-management-title">{t("Cash Management")}</h1>
        <p className="cash-management-track-cash-flow">
          {t("Track cash flow, reconcile drawer, and monitor outstanding payments")}
        </p>
      </div>

      {error && (
        <p className="cash-management-error" role="alert">
          {error}
        </p>
      )}

      {/* View Selector */}
      <div className="cash-management-view-selector">
        {[
          { v: "daily", label: t("Daily") },
          { v: "weekly", label: t("Weekly") },
          { v: "monthly", label: t("Monthly") },
        ].map((opt) => (
          <button
            key={opt.v}
            onClick={() => setView(opt.v)}
            className={`view-btn${view === opt.v ? " active" : ""}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* ══ DAILY VIEW ══════════════════════════════════════ */}
      {view === "daily" && (
        <>
          {/* Top row: Opening + Expected + Actual */}
          <div className="cash-management-top-row-opening">
            {/* Opening Balance */}
            <div className="cash-management-opening-balance">
              <div className="cash-management-opening-balance-div">
                <div className="cash-management-opening-balance-div-2">
                  <Wallet
                    size={20}
                    className="cash-management-opening-balance-icon"
                  />
                </div>
              </div>
              <p className="cash-management-morning-opening">{t("Morning Opening")}</p>
              <p className="cash-management-birr">
                {dailyData.openingBalance.toLocaleString()} {t("Birr")}
              </p>
              <p className="cash-management-from-orders-due">
                {today.opened
                  ? t("Carried over · opened by {name}", { name: today.openedBy ?? t("staff") })
                  : t("Not opened yet today")}
              </p>
            </div>

            {/* Expected Income */}
            <div className="cash-management-opening-balance">
              <div className="cash-management-opening-balance-div">
                <div className="cash-management-expected-income-div">
                  <TrendingUp
                    size={20}
                    className="cash-management-expected-income-icon"
                  />
                </div>
              </div>
              <p className="cash-management-morning-opening">{t("Expected Income")}</p>
              <p className="cash-management-birr-2">
                {dailyData.expectedIncome.toLocaleString()} {t("Birr")}
              </p>
              <p className="cash-management-from-orders-due">
                {t("From orders due today")}
              </p>
            </div>

            {/* Actual Earnings */}
            <div className="cash-management-opening-balance">
              <div className="cash-management-opening-balance-div">
                <div className="cash-management-actual-earnings-div">
                  <DollarSign
                    size={20}
                    className="cash-management-actual-earnings-icon"
                  />
                </div>
              </div>
              <p className="cash-management-morning-opening">{t("Actual Earnings")}</p>
              <p className="cash-management-birr-3">
                {dailyData.actualEarnings.toLocaleString()} {t("Birr")}
              </p>
              <div className="cash-management-actual-earnings-div-2">
                {incomeDifference >= 0 ? (
                  <CheckCircle
                    size={14}
                    className="cash-management-actual-earnings-icon"
                  />
                ) : (
                  <AlertCircle
                    size={14}
                    className="cash-management-actual-earnings-icon-2"
                  />
                )}
                <span
                  className="cash-management-birr-vs-expected"
                  style={{
                    color: incomeDifference >= 0 ? "#10b981" : "#ef4444",
                  }}
                >
                  {incomeDifference >= 0 ? "+" : ""}
                  {incomeDifference} {t("Birr vs expected")}
                </span>
              </div>
            </div>
          </div>

          {/* Payment breakdown + Outstanding */}
          <div className="cash-management-payment-breakdown-outstandin">
            {/* Payment Methods */}
            <div className="cash-management-opening-balance">
              <h3 className="cash-management-payment-breakdown">
                {t("Payment Breakdown")}
              </h3>
              <div className="cash-management-payment-methods-div">
                <div className="cash-management-payment-methods-div-2">
                  <div className="cash-management-payment-methods-div-3">
                    <div className="cash-management-payment-methods-div-4">
                      <Wallet
                        size={18}
                        className="cash-management-payment-methods-icon"
                      />
                      <span className="cash-management-cash-collected">
                        {t("Cash Collected")}
                      </span>
                    </div>
                    <span className="cash-management-birr-4">
                      {dailyData.cashCollected.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                </div>
                <div className="cash-management-payment-methods-div-2">
                  <div className="cash-management-payment-methods-div-3">
                    <div className="cash-management-payment-methods-div-4">
                      <CreditCard
                        size={18}
                        className="cash-management-expected-income-icon"
                      />
                      <span className="cash-management-cash-collected">
                        {t("Online Payments")}
                      </span>
                    </div>
                    <span className="cash-management-birr-5">
                      {dailyData.onlinePayments.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                </div>
                <div className="cash-management-payment-methods-div-5">
                  <div className="cash-management-payment-methods-div-3">
                    <span className="cash-management-total-today">
                      {t("Total Today")}
                    </span>
                    <span className="cash-management-birr-6">
                      {dailyData.actualEarnings.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Outstanding Orders */}
            <div className="cash-management-opening-balance">
              <h3 className="cash-management-payment-breakdown">
                {t("Outstanding Orders")}
              </h3>
              <div className="cash-management-outstanding-orders-div">
                {dailyData.outstandingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="cash-management-outstanding-orders-div-2"
                  >
                    <div>
                      <p className="cash-management-outstanding-orders-p">
                        {order.id}
                      </p>
                      <p className="cash-management-outstanding-orders-p-2">
                        {order.customer}
                      </p>
                    </div>
                    <span className="cash-management-birr-7">
                      {order.due.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                ))}
                {dailyData.outstandingOrders.length === 0 && (
                  <div className="cash-management-outstanding-orders-div-3">
                    <CheckCircle
                      size={36}
                      className="cash-management-outstanding-orders-icon"
                    />
                    <p className="cash-management-all-orders-collected">
                      {t("All orders collected!")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Take cash out (owner only) */}
          <div className="cash-management-opening-balance">
            <h3 className="cash-management-payment-breakdown">{t("Take Cash Out")}</h3>

            <div className="cash-management-withdraw-form">
              <input
                id="cash-withdraw-amount"
                type="number"
                min="1"
                placeholder={t("Amount (Birr)")}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="cash-management-end-of-day-input"
              />
              <input
                id="cash-withdraw-note"
                type="text"
                placeholder={t("What for? (optional)")}
                value={withdrawNote}
                onChange={(e) => setWithdrawNote(e.target.value)}
                className="cash-management-end-of-day-input"
              />
              <button
                onClick={handleTakeCashOut}
                disabled={!withdrawAmount}
                className="cash-management-record-cash-count"
                style={{
                  background: withdrawAmount
                    ? "linear-gradient(135deg,#1D4771,#54B6C3)"
                    : "#e2e8f0",
                  color: withdrawAmount ? "white" : "#94a3b8",
                  cursor: withdrawAmount ? "pointer" : "not-allowed",
                }}
              >
                {t("Take out")}
              </button>
            </div>

            {today.withdrawals.length > 0 && (
              <div className="cash-management-outstanding-orders-div">
                {today.withdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="cash-management-outstanding-orders-div-2"
                  >
                    <div>
                      <p className="cash-management-outstanding-orders-p">
                        {w.note || t("Cash taken out")}
                      </p>
                      <p className="cash-management-outstanding-orders-p-2">
                        {w.by ?? t("Owner")} ·{" "}
                        {new Date(w.createdAt).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span className="cash-management-birr-7">
                      −{w.amount.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* End of Day Reconciliation */}
          <div className="cash-management-opening-balance">
            <h3 className="cash-management-end-of-day">
              <Clock size={18} className="cash-management-end-of-day-icon" />
              {t("End of Day Reconciliation")}
            </h3>

            {!dailyData.reconciled ? (
              <div>
                <div className="cash-management-end-of-day-div">
                  <div className="cash-management-end-of-day-div-2">
                    <span className="cash-management-track-cash-flow">
                      {t("Opening Balance")}
                    </span>
                    <span className="cash-management-birr-8">
                      {dailyData.openingBalance.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                  <div className="cash-management-end-of-day-div-2">
                    <span className="cash-management-track-cash-flow">
                      {t("+ Cash Collected")}
                    </span>
                    <span className="cash-management-birr-9">
                      +{dailyData.cashCollected.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                  {today.withdrawalTotal > 0 && (
                    <div className="cash-management-end-of-day-div-2">
                      <span className="cash-management-track-cash-flow">
                        {t("− Cash Taken Out")}
                      </span>
                      <span className="cash-management-birr-8">
                        −{today.withdrawalTotal.toLocaleString()} {t("Birr")}
                      </span>
                    </div>
                  )}
                  <div className="cash-management-end-of-day-div-3" />
                  <div className="cash-management-end-of-day-div-4">
                    <span className="cash-management-expected-in-drawer">
                      {t("Expected in Drawer")}
                    </span>
                    <span className="cash-management-birr-10">
                      {expectedCash.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                </div>

                <div className="cash-management-end-of-day-div-5">
                  <div className="cash-management-end-of-day-div-6">
                    <label className="cash-management-actual-cash-counted">
                      {t("Actual Cash Counted")}
                    </label>
                    <input
                      type="number"
                      value={countedAmount}
                      onChange={(e) => setCountedAmount(e.target.value)}
                      placeholder={t("Enter counted amount...")}
                      className="cash-management-end-of-day-input"
                      onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                      onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                    />
                  </div>
                  <button
                    onClick={handleReconcile}
                    disabled={!countedAmount}
                    className="cash-management-record-cash-count"
                    style={{
                      background: countedAmount
                        ? "linear-gradient(135deg,#10b981,#059669)"
                        : "#e2e8f0",
                      color: countedAmount ? "white" : "#94a3b8",
                      cursor: countedAmount ? "pointer" : "not-allowed",
                    }}
                  >
                    <CheckCircle size={16} /> {t("Record Cash Count")}
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="cash-management-end-of-day-div-7"
                style={{
                  background: dailyData.difference >= 0 ? "#f0fdf4" : "#fef2f2",
                  border: `1.5px solid ${dailyData.difference >= 0 ? "#86efac" : "#fecaca"}`,
                }}
              >
                <div className="cash-management-opening-balance-div">
                  {dailyData.difference >= 0 ? (
                    <CheckCircle
                      size={24}
                      className="cash-management-actual-earnings-icon"
                    />
                  ) : (
                    <AlertCircle
                      size={24}
                      className="cash-management-actual-earnings-icon-2"
                    />
                  )}
                  <div>
                    <p
                      className="cash-management-end-of-day-p"
                      style={{
                        color:
                          dailyData.difference >= 0 ? "#15803d" : "#991b1b",
                      }}
                    >
                      {dailyData.difference >= 0
                        ? t("Cash Balanced ✓")
                        : t("Cash Shortage")}
                    </p>
                    <p
                      className="cash-management-all-orders-collected"
                      style={{
                        color:
                          dailyData.difference >= 0 ? "#16a34a" : "#dc2626",
                      }}
                    >
                      {t("Reconciliation completed")}
                      {today.closedBy ? ` ${t("by {name}", { name: today.closedBy })}` : ""}
                    </p>
                  </div>
                </div>
                <div className="cash-management-end-of-day-div-8">
                  <span className="cash-management-expected">{t("Expected:")}</span>
                  <span className="cash-management-birr-11">
                    {expectedCash.toLocaleString()} {t("Birr")}
                  </span>
                </div>
                <div className="cash-management-end-of-day-div-8">
                  <span className="cash-management-expected">{t("Counted:")}</span>
                  <span className="cash-management-birr-11">
                    {dailyData.endOfDayCounted.toLocaleString()} {t("Birr")}
                  </span>
                </div>
                <div
                  className="cash-management-end-of-day-div-9"
                  style={{
                    background:
                      dailyData.difference >= 0 ? "#d1fae5" : "#fecaca",
                  }}
                />
                <div className="cash-management-end-of-day-div-4">
                  <span
                    className="cash-management-difference"
                    style={{
                      color: dailyData.difference >= 0 ? "#15803d" : "#991b1b",
                    }}
                  >
                    {t("Difference:")}
                  </span>
                  <span
                    className="cash-management-birr-12"
                    style={{
                      color: dailyData.difference >= 0 ? "#10b981" : "#ef4444",
                    }}
                  >
                    {dailyData.difference >= 0 ? "+" : ""}
                    {dailyData.difference} {t("Birr")}
                  </span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ══ WEEKLY VIEW ═════════════════════════════════════ */}
      {view === "weekly" && (
        <div className="cash-management-page-2">
          <div className="cash-management-page-3">
            <table className="cash-management-table">
              <thead>
                <tr className="cash-management-tr">
                  {[t("Date"), t("Opening"), t("Cash Collected"), t("Online"), t("Total")].map(
                    (h) => (
                      <th key={h} className="cash-management-th">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {WEEKLY_DATA.map((day, i) => (
                  <tr key={i} className="cash-management-tr-2">
                    <td className="cash-management-td">
                      <span className="cash-management-birr-8">{day.date}</span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-13">
                        {day.opening.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-14">
                        {day.collected.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-15">
                        {day.online.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-16">
                        {day.total.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══ MONTHLY VIEW ════════════════════════════════════ */}
      {view === "monthly" && (
        <div className="cash-management-page-2">
          <div className="cash-management-page-3">
            <table className="cash-management-table">
              <thead>
                <tr className="cash-management-tr">
                  {[t("Period"), t("Opening"), t("Cash Collected"), t("Online"), t("Total")].map((h) => (
                    <th key={h} className="cash-management-th">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MONTHLY_DATA.map((week, i) => (
                  <tr key={i} className="cash-management-tr-2">
                    <td className="cash-management-td">
                      <span className="cash-management-birr-8">
                        {week.week}
                      </span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-13">
                        {week.opening.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-14">
                        {week.collected.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-15">
                        {week.online.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="cash-management-td">
                      <span className="cash-management-birr-17">
                        {week.total.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
