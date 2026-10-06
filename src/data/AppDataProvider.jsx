import { useCallback, useEffect, useState } from "react";
import { AppDataContext } from "./appDataContext";
import {
  addPayment,
  changeOrderStatus,
  getOrders,
  getPaymentAccounts,
  getPricing,
} from "./api";
import { useAuth } from "../auth/authContext";
import { t } from "../i18n";

const EMPTY_PRICING = { items: [], services: [], expressMultiplier: 1 };

export function AppDataProvider({ children }) {
  const [orders, setOrders] = useState([]);

  // The shop's Telebirr and bank accounts, for the "Bank / Service" lists
  const [accounts, setAccounts] = useState([]);

  // The server's message when a status change or payment is refused
  const [actionError, setActionError] = useState("");
  const { token } = useAuth();

  // Items, services and the express rate come from the server.
  // pricingVersion goes up on every load so the Pricing page can start fresh.
  const [pricing, setPricing] = useState(EMPTY_PRICING);
  const [pricingVersion, setPricingVersion] = useState(0);

  // Resolves once the fresh pricing is in the store
  const reloadPricing = useCallback(
    () =>
      getPricing(token).then((fresh) => {
        setPricing(fresh);
        setPricingVersion((v) => v + 1);
      }),
    [token],
  );

  useEffect(() => {
    if (!token) return;

    // A failed load leaves the lists empty until the next reload
    reloadPricing().catch(() => {});
  }, [token, reloadPricing]);

  // Orders live on the server; every change is sent there and the list is
  // then loaded again, so all pages show what is really saved.
  const reloadOrders = useCallback(
    () => getOrders(token).then(setOrders),
    [token],
  );

  useEffect(() => {
    if (!token) return;

    reloadOrders().catch(() => {});

    getPaymentAccounts(token)
      .then(setAccounts)
      .catch(() => {});
  }, [token, reloadOrders]);

  // Runs one server change, then refreshes the list.
  // Resolves to true when it worked, false when the server refused it.
  const run = async (action) => {
    setActionError("");

    try {
      await action();
      return true;
    } catch (err) {
      setActionError(t(err.message));
      return false;
    } finally {
      await reloadOrders().catch(() => {});
    }
  };

  // Pages know orders by their LS-0001 code; the server wants the database id
  const dbIdOf = (code) => orders.find((o) => o.id === code)?.dbId;

  const setOrderStatus = (code, status) =>
    run(() => changeOrderStatus(token, dbIdOf(code), status));

  const setOrdersStatus = (codes, status) =>
    run(async () => {
      for (const code of codes) {
        await changeOrderStatus(token, dbIdOf(code), status);
      }
    });

  // method is "cash" or "bank"; bank is the account's name, e.g. "Zemen Bank"
  const recordPayment = (code, amount, { method = "cash", bank = "" } = {}) =>
    run(() =>
      addPayment(
        token,
        dbIdOf(code),
        method === "cash"
          ? { method: "CASH", amount }
          : {
              method: "TRANSFER",
              accountId: accounts.find((a) => a.name === bank)?.id,
              amount,
            },
      ),
    );

  return (
    <AppDataContext.Provider
      value={{
        orders,
        accounts,
        reloadOrders,
        pricing,
        pricingVersion,
        reloadPricing,
        setOrderStatus,
        setOrdersStatus,
        recordPayment,
      }}
    >
      {children}

      {actionError && (
        <div
          role="alert"
          className="fixed bottom-6 left-1/2 z-[5000] flex max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700 shadow-[0_8px_24px_rgba(15,23,42,0.18)]"
        >
          <span>{actionError}</span>

          <button
            type="button"
            aria-label={t("Dismiss")}
            onClick={() => setActionError("")}
            className="cursor-pointer border-none bg-transparent text-lg leading-none text-rose-700"
          >
            ×
          </button>
        </div>
      )}
    </AppDataContext.Provider>
  );
}
