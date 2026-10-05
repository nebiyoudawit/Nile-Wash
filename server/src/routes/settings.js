import { Router } from "express";
import { getSettings, setExpressMultiplier } from "../controllers/settingController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, getSettings);
router.put("/express-multiplier", requireAuth, requireRole("admin"), setExpressMultiplier);

export default router;
