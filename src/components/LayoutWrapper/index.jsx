import { useState } from "react";

import { Layout } from "../Layout";

import { Dashboard } from "../../pages/employee/Dashboard";

import { Orders } from "../../pages/employee/Orders";

import { Customer } from "../../pages/employee/Customer";

import { Drawer } from "../../pages/employee/Drawer";

import { NewOrderModal } from "../NewOrderModal";

import { PickupModal } from "../PickupModal";

import { TakePaymentModal } from "../TakePaymentModal";

import { dayFromToday } from "../../utils/orderHelpers";

export function LayoutWrapper({ page }) {
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);

  const [showPickupModal, setShowPickupModal] = useState(false);

  const [showTakePaymentModal, setShowTakePaymentModal] = useState(false);

  // Order handed to the Pickup modal from an order's details (null = search)

  const [pickupOrder, setPickupOrder] = useState(null);

  const [orders, setOrders] = useState([
    {
      id: "LS-01",

      customer: "Abebe Kebede",

      phone: "+251 911 234 567",

      items: 5,

      total: 450,

      status: "ready",

      time: "09:30 AM",

      dueDate: dayFromToday(0),

      paid: 450,
    },

    {
      id: "LS-02",

      customer: "Tigist Alemayehu",

      phone: "+251 922 345 678",

      items: 8,

      total: 680,

      status: "ready",

      time: "10:15 AM",

      dueDate: dayFromToday(0),

      paid: 200,
    },

    {
      id: "LS-03",

      customer: "Dawit Tesfaye",

      phone: "+251 933 456 789",

      items: 3,

      total: 275,

      status: "ready",

      time: "11:00 AM",

      dueDate: dayFromToday(-1),

      paid: 0,
    },

    {
      id: "LS-04",

      customer: "Meron Haile",

      phone: "+251 944 567 890",

      items: 12,

      total: 920,

      status: "ready",

      time: "11:45 AM",

      dueDate: dayFromToday(1),

      paid: 920,
    },

    {
      id: "LS-05",

      customer: "Yohannes Bekele",

      phone: "+251 955 678 901",

      items: 6,

      total: 530,

      status: "ready",

      time: "12:30 PM",

      dueDate: dayFromToday(-2),

      paid: 530,
    },

    {
      id: "LS-06",

      customer: "Selam Gebre",

      phone: "+251 966 789 012",

      items: 4,

      total: 380,

      status: "ready",

      time: "01:15 PM",

      dueDate: dayFromToday(2),

      paid: 0,
    },

    {
      id: "LS-07",

      customer: "Daniel Tadesse",

      phone: "+251 977 890 123",

      items: 9,

      total: 740,

      status: "ready",

      time: "02:00 PM",

      dueDate: dayFromToday(0),

      paid: 740,
    },
  ]);

  // Single status change (used by StatusDropdown in row)

  const handleStatusChange = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order,
      ),
    );
  };

  // ✅ NEW — bulk status change (one call, updates all selected ids at once)

  const handleBulkStatusChange = (ids, newStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        ids.includes(order.id) ? { ...order, status: newStatus } : order,
      ),
    );
  };

  // ✅ NEW — bulk delete

  const handleBulkDelete = (ids) => {
    setOrders((prev) => prev.filter((order) => !ids.includes(order.id)));
  };

  const handlePickupOrder = (order) => {
    setPickupOrder(order || null);

    setShowPickupModal(true);
  };

  const handleClosePickup = () => {
    setShowPickupModal(false);

    setPickupOrder(null);
  };

  const handlePaymentRecorded = (orderId, amount) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              paid: Math.min(order.total, (order.paid || 0) + amount),
            }
          : order,
      ),
    );
  };

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return (
          <Dashboard
            orders={orders}
            onPickupOrder={handlePickupOrder}
            onPaymentRecorded={handlePaymentRecorded}
            onStatusChange={handleStatusChange}
            onBulkStatusChange={handleBulkStatusChange}
            onBulkDelete={handleBulkDelete}
            onOpenNewOrder={() => setShowNewOrderModal(true)}
            onOpenPickup={() => setShowPickupModal(true)}
            onOpenTakePayment={() => setShowTakePaymentModal(true)}
          />
        );

      case "orders":
        return (
          <Orders
            orders={orders}
            onPickupOrder={handlePickupOrder}
            onPaymentRecorded={handlePaymentRecorded}
            onStatusChange={handleStatusChange}
            onBulkStatusChange={handleBulkStatusChange}
            onOpenNewOrder={() => setShowNewOrderModal(true)}
            onOpenPickup={() => setShowPickupModal(true)}
            onOpenTakePayment={() => setShowTakePaymentModal(true)}
          />
        );

      case "customer":
        return (
          <Customer
            orders={orders}
            onPickupOrder={handlePickupOrder}
            onStatusChange={handleStatusChange}
            onOpenNewOrder={() => setShowNewOrderModal(true)}
            onOpenPickup={() => setShowPickupModal(true)}
            onOpenTakePayment={() => setShowTakePaymentModal(true)}
          />
        );

      case "drawer":
        return (
          <Drawer
            orders={orders}
            onStatusChange={handleStatusChange}
            onOpenNewOrder={() => setShowNewOrderModal(true)}
            onOpenPickup={() => setShowPickupModal(true)}
            onOpenTakePayment={() => setShowTakePaymentModal(true)}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Layout
      orders={orders}
      onStatusChange={handleStatusChange}
      onOpenNewOrder={() => setShowNewOrderModal(true)}
      onOpenPickup={() => setShowPickupModal(true)}
      onOpenTakePayment={() => setShowTakePaymentModal(true)}
    >
      {renderPage()}

      <NewOrderModal
        isOpen={showNewOrderModal}
        onClose={() => setShowNewOrderModal(false)}
      />

      <PickupModal
        key={pickupOrder?.id ?? "search"}
        isOpen={showPickupModal}
        onClose={handleClosePickup}
        preselectedOrder={pickupOrder}
        orders={orders}
        onStatusChange={handleStatusChange}
      />

      <TakePaymentModal
        isOpen={showTakePaymentModal}
        onClose={() => setShowTakePaymentModal(false)}
      />
    </Layout>
  );
}
