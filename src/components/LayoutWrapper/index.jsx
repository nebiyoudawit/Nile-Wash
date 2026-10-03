import { useState } from "react";

import { Layout } from "../Layout";

import { Dashboard } from "../../pages/employee/Dashboard";

import { Orders } from "../../pages/employee/Orders";

import { Customer } from "../../pages/employee/Customer";

import { Drawer } from "../../pages/employee/Drawer";

import { NewOrderModal } from "../NewOrderModal";

import { PickupModal } from "../PickupModal";

import { TakePaymentModal } from "../TakePaymentModal";

import { useAppData } from "../../data/appDataContext";

export function LayoutWrapper({ page }) {
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);

  const [showPickupModal, setShowPickupModal] = useState(false);

  const [showTakePaymentModal, setShowTakePaymentModal] = useState(false);

  // Order handed to the Pickup modal from an order's details (null = search)

  const [pickupOrder, setPickupOrder] = useState(null);

  // Bumped when the New Order modal closes so the next one starts fresh
  // with its own order number

  const [newOrderKey, setNewOrderKey] = useState(0);

  // Orders live in the shared store so every page and modal sees the same list

  const {
    orders,
    addOrder,
    setOrderStatus: handleStatusChange,
    setOrdersStatus: handleBulkStatusChange,
    removeOrders: handleBulkDelete,
    recordPayment: handlePaymentRecorded,
  } = useAppData();

  const handlePickupOrder = (order) => {
    setPickupOrder(order || null);

    setShowPickupModal(true);
  };

  const handleClosePickup = () => {
    setShowPickupModal(false);

    setPickupOrder(null);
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
        key={newOrderKey}
        isOpen={showNewOrderModal}
        onClose={() => {
          setShowNewOrderModal(false);

          setNewOrderKey((k) => k + 1);
        }}
        onOrderCreated={addOrder}
      />

      <PickupModal
        key={pickupOrder?.id ?? "search"}
        isOpen={showPickupModal}
        onClose={handleClosePickup}
        preselectedOrder={pickupOrder}
        orders={orders}
        onStatusChange={handleStatusChange}
        onPaymentRecorded={handlePaymentRecorded}
      />

      <TakePaymentModal
        isOpen={showTakePaymentModal}
        onClose={() => setShowTakePaymentModal(false)}
        orders={orders}
        onPaymentRecorded={({ orderId, amount }) =>
          handlePaymentRecorded(orderId, amount)
        }
      />
    </Layout>
  );
}
