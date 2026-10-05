import { Router } from "express";
import { listPaymentAccounts } from "../controllers/paymentAccountController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listPaymentAccounts);

export default router;
