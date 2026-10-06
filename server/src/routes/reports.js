import { Router } from "express";
import { exportReport } from "../controllers/exportController.js";
import { getActivity, getDashboard, getFinancial } from "../controllers/reportController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/activity", requireAuth, getActivity);
router.get("/dashboard", requireAuth, requireRole("admin"), getDashboard);
router.get("/financial", requireAuth, requireRole("admin"), getFinancial);
router.get("/export", requireAuth, requireRole("admin"), exportReport);

export default router;
