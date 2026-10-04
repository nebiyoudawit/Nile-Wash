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

const SAMPLE_PRICING = {
  items: [
    { id: "shirt", label: "Shirt", price: 35 },
    { id: "trouser", label: "Trouser", price: 45 },
    { id: "suit", label: "Suit", price: 120 },
    { id: "dress", label: "Dress", price: 80 },
    { id: "jacket", label: "Jacket", price: 90 },
    { id: "blanket", label: "Blanket", price: 150 },
    { id: "bedsheet", label: "Bed Sheet", price: 100 },
    { id: "curtain", label: "Curtain", price: 130 },
    { id: "towel", label: "Towel", price: 30 },
    { id: "sweater", label: "Sweater", price: 55 },
  ],
  services: [
    { id: "wash", label: "Wash & Fold", multiplier: 1.0 },
    { id: "dryclean", label: "Dry Clean", multiplier: 1.5 },
    { id: "iron", label: "Iron Only", multiplier: 0.6 },
    { id: "wash_iron", label: "Wash & Iron", multiplier: 1.2 },
  ],
  expressMultiplier: 1.5,
};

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

export const getInitialPricing = () => ({
  items: SAMPLE_PRICING.items.map((i) => ({ ...i })),
  services: SAMPLE_PRICING.services.map((s) => ({ ...s })),
  expressMultiplier: SAMPLE_PRICING.expressMultiplier,
});

// Resolves to { token, user }; throws when the login is wrong
export const login = (username, password) =>
  request("/auth/login", { method: "POST", body: { username, password } });

// Resolves to { user } for a token the server still accepts
export const getMe = (token) => request("/auth/me", { token });
