import { Router } from "express";
import { createItem, listItems, updateItem } from "../controllers/itemController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listItems);
router.post("/", requireAuth, requireRole("admin"), createItem);
router.patch("/:id", requireAuth, requireRole("admin"), updateItem);

export default router;
