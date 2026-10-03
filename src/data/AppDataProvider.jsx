import { useState } from "react";
import { AppDataContext } from "./appDataContext";
import { getInitialOrders, getInitialPricing } from "./api";

const currentTime = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

export function AppDataProvider({ children }) {
  const [orders, setOrders] = useState(getInitialOrders);
  const [pricing, setPricing] = useState(getInitialPricing);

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

  const removeOrders = (ids) => {
    setOrders((prev) => prev.filter((o) => !ids.includes(o.id)));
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

  const updatePricing = (changes) => {
    setPricing((prev) => ({ ...prev, ...changes }));
  };

  return (
    <AppDataContext.Provider
      value={{
        orders,
        pricing,
        addOrder,
        setOrderStatus,
        setOrdersStatus,
        removeOrders,
        recordPayment,
        updatePricing,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}
