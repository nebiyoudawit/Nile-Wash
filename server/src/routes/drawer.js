import { Router } from "express";
import {
  closeDrawer,
  correctOpening,
  getToday,
  listDays,
  openDrawer,
} from "../controllers/drawerController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/today", requireAuth, getToday);
router.post("/open", requireAuth, openDrawer);
router.post("/close", requireAuth, closeDrawer);
router.patch("/today", requireAuth, requireRole("admin"), correctOpening);
router.get("/", requireAuth, requireRole("admin"), listDays);

export default router;
