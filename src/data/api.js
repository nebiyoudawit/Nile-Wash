// Single place the app talks to the server from. Each function calls one
// /api/... address and hands the pages data in the shape they show.

// Without VITE_API_URL the app talks to /api on the same address it was
// loaded from, which is how it runs in production behind one web server.
const API_URL = import.meta.env.VITE_API_URL || "/api";

export const SESSION_EXPIRED = "nilewash:session-expired";

// Sends a JSON request to the backend and returns the parsed answer.
// Throws an Error carrying the server's message when the request fails.
const request = async (path, { method = "GET", body, token } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server.");
  }

  const data = await res.json().catch(() => null);

  // The server no longer accepts this login (12 hours have passed):
  // AuthProvider hears this and sends the person back to the login page
  if (res.status === 401 && token) {
    window.dispatchEvent(new Event(SESSION_EXPIRED));
  }

  if (!res.ok) throw new Error(data?.error || "Something went wrong.");

  return data;
};

// Resolves to { token, user }; throws when the login is wrong
export const login = (username, password) =>
  request("/auth/login", { method: "POST", body: { username, password } });

// Resolves to { user } for a token the server still accepts
export const getMe = (token) => request("/auth/me", { token });

export const changePassword = (token, currentPassword, newPassword) =>
  request("/auth/password", {
    method: "POST",
    token,
    body: { currentPassword, newPassword },
  });

// ── Pricing ────────────────────────────────────────────────
// The server calls the display name "name"; the pages call it "label".

const toItem = (item) => ({
  id: item.id,
  label: item.name,
  price: item.price,
  active: item.active,
});

const toService = (service) => ({
  id: service.id,
  label: service.name,
  multiplier: service.multiplier,
});

// Resolves to { items, services, expressMultiplier }.
// Admins get turned-off items too; everyone else only active ones.
export const getPricing = async (token) => {
  const [items, services, settings] = await Promise.all([
    request("/items?all=true", { token }),
    request("/services", { token }),
    request("/settings", { token }),
  ]);

  return {
    items: items.map(toItem),
    services: services.map(toService),
    expressMultiplier: settings.expressMultiplier,
  };
};

export const createItem = (token, { label, price }) =>
  request("/items", { method: "POST", token, body: { name: label, price } });

export const updateItem = (token, id, { label, price, active }) =>
  request(`/items/${id}`, {
    method: "PATCH",
    token,
    body: { name: label, price, active },
  });

export const updateService = (token, id, { label, multiplier }) =>
  request(`/services/${id}`, {
    method: "PATCH",
    token,
    body: { name: label, multiplier },
  });

export const setExpressMultiplier = (token, value) =>
  request("/settings/express-multiplier", {
    method: "PUT",
    token,
    body: { value },
  });

// ── Customers ──────────────────────────────────────────────

const shortDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

// Turns a server customer into the shape the pages show.
// `code` is the C001-style number; `id` stays the real database id.
const toCustomer = (customer) => ({
  id: customer.id,
  code: `C${String(customer.id).padStart(3, "0")}`,
  name: customer.name,
  phone: customer.phone,
  email: customer.email || "",
  address: customer.address || "",
  totalOrders: customer.totalOrders,
  totalSpent: customer.totalSpent,
  amountOwed: customer.amountOwed,
  joinDate: shortDate(customer.createdAt),
  orders: customer.orders.map((order) => ({
    id: order.code,
    items: order.items,
    total: order.total,
    status: order.status,
    date: shortDate(order.createdAt),
  })),
});

// Newest first. `search` matches part of a name or phone number.
export const getCustomers = async (token, search = "") => {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  const customers = await request(`/customers${query}`, { token });

  return customers.map(toCustomer);
};

export const createCustomer = async (token, { name, phone, email, address }) =>
  toCustomer(
    await request("/customers", {
      method: "POST",
      token,
      body: { name, phone, email, address },
    }),
  );

export const updateCustomer = async (
  token,
  id,
  { name, phone, email, address },
) =>
  toCustomer(
    await request(`/customers/${id}`, {
      method: "PATCH",
      token,
      body: { name, phone, email, address },
    }),
  );

// Admins only, and never a customer who has orders
export const deleteCustomer = (token, id) =>
  request(`/customers/${id}`, { method: "DELETE", token });

// ── Orders ─────────────────────────────────────────────────

const clockTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

// "YYYY-MM-DD" in the shop's own time zone
const localDay = (iso) => {
  const d = new Date(iso);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

// Turns a server order into the shape the pages and modals show.
// This is the one place where server names and CAPITAL statuses are
// translated. `id` is the LS-0001 code; `dbId` is the real database id.
const toOrder = (order) => ({
  dbId: order.id,
  id: order.code,
  customerId: order.customer.id,
  customer: order.customer.name,
  phone: order.customer.phone,
  status: order.status.toLowerCase(),
  serviceType: order.serviceType.toLowerCase(),
  expressMultiplier: order.expressRate,
  subtotal: order.subtotal,
  total: order.total,
  paid: order.paid,
  items: order.lines.reduce((count, line) => count + line.quantity, 0),
  dueDate: order.pickupDate,
  date: localDay(order.createdAt),
  createdDate: shortDate(order.createdAt),
  time: clockTime(order.createdAt),
  lines: order.lines.map((line) => ({
    id: line.id,
    itemId: line.itemId,
    serviceId: line.serviceId,
    itemLabel: line.itemName,
    serviceLabel: line.serviceName,
    color: (line.color || "").toLowerCase(),
    colorLabel: line.color || "",
    note: line.note || "",
    qty: line.quantity,
    unitPrice: line.unitPrice,
    lineTotal: line.lineTotal,
  })),
  payments: order.payments.map((payment) => ({
    id: payment.id,
    date: shortDate(payment.createdAt),
    time: clockTime(payment.createdAt),
    method:
      payment.method === "CASH"
        ? "Cash"
        : `Bank (${payment.account?.name ?? "transfer"})`,
    amount: payment.amount,
    note: payment.note || "",
  })),
  history: order.statusChanges.map((change) => ({
    id: change.id,
    from: change.fromStatus ? change.fromStatus.toLowerCase() : null,
    to: change.toStatus.toLowerCase(),
    date: shortDate(change.changedAt),
    time: clockTime(change.changedAt),
  })),
});

// Newest first. Filters are optional: { status, search, customerId }.
export const getOrders = async (token, filters = {}) => {
  const query = new URLSearchParams();

  if (filters.status) query.set("status", filters.status);
  if (filters.search) query.set("search", filters.search);
  if (filters.customerId) query.set("customerId", filters.customerId);

  const text = query.toString();
  const orders = await request(`/orders${text ? `?${text}` : ""}`, { token });

  return orders.map(toOrder);
};

export const getOrder = async (token, dbId) =>
  toOrder(await request(`/orders/${dbId}`, { token }));

// order: { customerId, serviceType, pickupDate?, lines, payment? }
// The server works out every price itself.
export const createOrder = async (token, order) =>
  toOrder(await request("/orders", { method: "POST", token, body: order }));

// status is the lowercase one the pages use ("washing", "canceled", ...)
export const changeOrderStatus = async (token, dbId, status) =>
  toOrder(
    await request(`/orders/${dbId}/status`, {
      method: "PATCH",
      token,
      body: { status: String(status).toUpperCase() },
    }),
  );

// payment: { method: "CASH" | "TRANSFER", accountId?, amount, note? }
export const addPayment = async (token, dbId, payment) =>
  toOrder(
    await request(`/orders/${dbId}/payments`, {
      method: "POST",
      token,
      body: payment,
    }),
  );

// The shop's own Telebirr and bank accounts: [{ id, name, type, number, holderName }]
export const getPaymentAccounts = (token) =>
  request("/payment-accounts", { token });

// ── Cash drawer ────────────────────────────────────────────
// A "day" from the server: { date, opened, openingBalance, openedBy,
// countedCash, reconciled, closedBy, cashIn, transfers, transferTotal, total,
// withdrawals, withdrawalTotal, expectedCash, difference }.
// Today's also carries `payments` (today's transactions), `firstDay`,
// `nextOpening` (what today would open with) and `pendingClose` (an earlier
// day that was never counted).

export const getDrawerToday = (token) => request("/drawer/today", { token });

// The opening cash is carried over from the last count. A number is only
// sent on the very first day, when there is nothing to carry over.
export const openDrawer = (token, openingBalance) =>
  request("/drawer/open", {
    method: "POST",
    token,
    body: openingBalance === undefined ? {} : { openingBalance },
  });

// Closes whichever day is still open, which may be yesterday's
export const closeDrawer = (token, countedCash) =>
  request("/drawer/close", { method: "POST", token, body: { countedCash } });

// Admin only: the owner taking cash out of the drawer
export const takeCashOut = (token, amount, note) =>
  request("/drawer/withdrawals", {
    method: "POST",
    token,
    body: { amount, note },
  });

// Admin only. from and to are days like "2026-10-05"; newest day first.
export const getDrawerDays = (token, from, to) =>
  request(`/drawer?from=${from}&to=${to}`, { token });

// ── Expenses ───────────────────────────────────────────────

// Admin only. What the shop spent between two days, newest first.
export const getExpenses = (token, from, to) =>
  request(`/expenses?from=${from}&to=${to}`, { token });

// category is one of EXPENSE_CATEGORIES on the Financial Reports page
export const createExpense = (token, { category, amount, date, note }) =>
  request("/expenses", {
    method: "POST",
    token,
    body: { category, amount, date, note },
  });

export const deleteExpense = (token, id) =>
  request(`/expenses/${id}`, { method: "DELETE", token });

// ── Reports ────────────────────────────────────────────────

// "Today", "1 day ago", "12 mins ago" ... from a server timestamp
const timeAgo = (iso) => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "min" : "mins"} ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;

  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
};

// Admin only: today's numbers, revenue charts, orders by status, payment methods
export const getDashboardReport = (token) =>
  request("/reports/dashboard", { token });

// Admin only. from and to are days like "2026-10-05", both included.
export const getFinancialReport = async (token, from, to) => {
  const report = await request(`/reports/financial?from=${from}&to=${to}`, { token });

  return {
    ...report,
    topCustomers: report.topCustomers.map((customer) => ({
      ...customer,
      lastVisit: timeAgo(customer.lastVisit),
    })),
  };
};

// Admin only: fetches the Excel report for the dates and saves it as a file.
// Throws with the server's message when it can't be made.
export const downloadReportExcel = async (token, from, to) => {
  let res;
  try {
    res = await fetch(`${API_URL}/reports/export?from=${from}&to=${to}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new Error("Can't reach the server.");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || "The report couldn't be exported.");
  }

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");

  link.href = url;
  link.download = `nile-wash-report_${from}_to_${to}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

// The latest order events, worded for the "Recent Activity" list.
// kind is "new", "delivered", "canceled" or "status".
// Resolves to { items, page, totalPages }; page 1 is the newest.
export const getRecentActivity = async (token, page = 1) => {
  const result = await request(`/reports/activity?page=${page}`, { token });

  const items = result.items.map((change) => {
    const status = change.toStatus.toLowerCase();
    const kind =
      change.fromStatus === null
        ? "new"
        : status === "delivered" || status === "canceled"
          ? status
          : "status";

    const message = {
      new: `New order ${change.orderCode} received from ${change.customerName}`,
      delivered: `Order ${change.orderCode} delivered to ${change.customerName}`,
      canceled: `Order ${change.orderCode} was canceled`,
      status: `Order ${change.orderCode} marked as ${status}`,
    }[kind];

    return { id: change.id, kind, message, time: timeAgo(change.changedAt) };
  });

  return { items, page: result.page, totalPages: result.totalPages };
};
