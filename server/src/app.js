import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import customerRoutes from "./routes/customers.js";
import drawerRoutes from "./routes/drawer.js";
import itemRoutes from "./routes/items.js";
import orderRoutes from "./routes/orders.js";
import paymentAccountRoutes from "./routes/paymentAccounts.js";
import paymentRoutes from "./routes/payments.js";
import reportRoutes from "./routes/reports.js";
import serviceRoutes from "./routes/services.js";
import settingRoutes from "./routes/settings.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payment-accounts", paymentAccountRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/drawer", drawerRoutes);
app.use("/api/reports", reportRoutes);

// These two must stay last: unknown /api URLs, then any thrown error
app.use("/api", notFound);
app.use(errorHandler);

export default app;
