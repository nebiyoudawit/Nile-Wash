import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import authRoutes from "./routes/auth.js";
import customerRoutes from "./routes/customers.js";
import drawerRoutes from "./routes/drawer.js";
import expenseRoutes from "./routes/expenses.js";
import itemRoutes from "./routes/items.js";
import orderRoutes from "./routes/orders.js";
import paymentAccountRoutes from "./routes/paymentAccounts.js";
import paymentRoutes from "./routes/payments.js";
import reportRoutes from "./routes/reports.js";
import serviceRoutes from "./routes/services.js";
import settingRoutes from "./routes/settings.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { limitText } from "./middleware/limitText.js";

const app = express();

// Behind nginx (or another proxy) the visitor's real address is in a header.
// Set TRUST_PROXY=1 there so the login limit counts visitors, not the proxy.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);
}

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN, exposedHeaders: ["X-Total-Count"] }));
app.use(express.json());
app.use(limitText);

// Slows down password guessing: 10 tries per address every 15 minutes
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please wait 15 minutes and try again." },
});

app.use("/api/auth/login", loginLimit);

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
app.use("/api/expenses", expenseRoutes);
app.use("/api/reports", reportRoutes);

// These two must stay last: unknown /api URLs, then any thrown error
app.use("/api", notFound);
app.use(errorHandler);

export default app;
