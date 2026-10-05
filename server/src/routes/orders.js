import { Router } from "express";
import {
  addPayment,
  changeOrderStatus,
  createOrder,
  getOrder,
  listOrders,
} from "../controllers/orderController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Orders are canceled, never deleted, so there is no DELETE route.
router.get("/", requireAuth, listOrders);
router.get("/:id", requireAuth, getOrder);
router.post("/", requireAuth, createOrder);
router.patch("/:id/status", requireAuth, changeOrderStatus);
router.post("/:id/payments", requireAuth, addPayment);

export default router;
