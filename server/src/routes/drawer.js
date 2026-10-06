import { Router } from "express";
import {
  closeDrawer,
  getToday,
  listDays,
  listWithdrawals,
  openDrawer,
  takeCashOut,
} from "../controllers/drawerController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/today", requireAuth, getToday);
router.post("/open", requireAuth, openDrawer);
router.post("/close", requireAuth, closeDrawer);

// Only the owner takes cash out of the drawer or looks back over past days
router.get("/withdrawals", requireAuth, requireRole("admin"), listWithdrawals);
router.post("/withdrawals", requireAuth, requireRole("admin"), takeCashOut);
router.get("/", requireAuth, requireRole("admin"), listDays);

export default router;
