import { Router } from "express";
import {
  createExpense,
  deleteExpense,
  listExpenses,
} from "../controllers/expenseController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// Only the owner sees or records what the shop spends
router.get("/", requireAuth, requireRole("admin"), listExpenses);
router.post("/", requireAuth, requireRole("admin"), createExpense);
router.delete("/:id", requireAuth, requireRole("admin"), deleteExpense);

export default router;
