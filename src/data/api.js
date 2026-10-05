// Single place the app gets its data from.
// Everything here is sample data for now; when the backend is ready,
// replace the bodies of these functions with calls to /api/... and the
// rest of the app keeps working unchanged.

import { dayFromToday } from "../utils/orderHelpers";

const SAMPLE_ORDERS = [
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
];

const API_URL = import.meta.env.VITE_API_URL;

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

  if (!res.ok) throw new Error(data?.error || "Something went wrong.");

  return data;
};

export const getInitialOrders = () => SAMPLE_ORDERS.map((o) => ({ ...o }));

// Resolves to { token, user }; throws when the login is wrong
export const login = (username, password) =>
  request("/auth/login", { method: "POST", body: { username, password } });

// Resolves to { user } for a token the server still accepts
export const getMe = (token) => request("/auth/me", { token });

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
