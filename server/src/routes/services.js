import { Router } from "express";
import { listServices, updateService } from "../controllers/serviceController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listServices);
router.patch("/:id", requireAuth, requireRole("admin"), updateService);

export default router;
