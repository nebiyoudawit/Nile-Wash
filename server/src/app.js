import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import customerRoutes from "./routes/customers.js";
import itemRoutes from "./routes/items.js";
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

// These two must stay last: unknown /api URLs, then any thrown error
app.use("/api", notFound);
app.use(errorHandler);

export default app;
