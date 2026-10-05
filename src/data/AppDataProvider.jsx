import { useCallback, useEffect, useState } from "react";
import { AppDataContext } from "./appDataContext";
import { getInitialOrders, getPricing } from "./api";
import { useAuth } from "../auth/authContext";

const EMPTY_PRICING = { items: [], services: [], expressMultiplier: 1 };

const currentTime = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

export function AppDataProvider({ children }) {
  const [orders, setOrders] = useState(getInitialOrders);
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

  // Takes what the New Order modal produces and puts it at the top of the list
  const addOrder = (created) => {
    setOrders((prev) => [
      {
        id: created.id,
        customer: created.customer,
        phone: created.phone,
        items: created.items,
        lines: created.lines,
        subtotal: created.subtotal,
        serviceType: created.serviceType,
        total: created.total,
        status: created.status || "new",
        time: currentTime(),
        dueDate: created.pickupDate || null,
        paid: created.paidNow || 0,
      },
      ...prev.filter((o) => o.id !== created.id),
    ]);
  };

  const setOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
  };

  const setOrdersStatus = (ids, status) => {
    setOrders((prev) =>
      prev.map((o) => (ids.includes(o.id) ? { ...o, status } : o)),
    );
  };

  const recordPayment = (orderId, amount) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, paid: Math.min(o.total, (o.paid || 0) + amount) }
          : o,
      ),
    );
  };

  return (
    <AppDataContext.Provider
      value={{
        orders,
        pricing,
        pricingVersion,
        reloadPricing,
        addOrder,
        setOrderStatus,
        setOrdersStatus,
        recordPayment,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}
