import { Router } from "express";
import { listPayments } from "../controllers/paymentController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), listPayments);

export default router;
