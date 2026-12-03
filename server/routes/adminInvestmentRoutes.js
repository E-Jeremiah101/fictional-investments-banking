import express from "express";
import {
  adjustInvestorEarnings,
  getAdminInvestors,
  updateInvestorTier,
} from "../controllers/adminInvestmentController.js";
import {
  getAdminInvestmentFeeReceipt,
  getAdminInvestmentWithdrawals,
  reviewSimulatedInvestmentFee,
} from "../controllers/adminInvestmentWithdrawalController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);
router.get("/", getAdminInvestors);
router.post("/:id/earnings-adjustments", adjustInvestorEarnings);
router.patch("/:id/tier", updateInvestorTier);
router.get("/withdrawals", getAdminInvestmentWithdrawals);
router.get(
  "/withdrawals/:id/fee-receipt/:stage",
  getAdminInvestmentFeeReceipt,
);
router.patch("/withdrawals/:id/review-fee/:stage", reviewSimulatedInvestmentFee);

export default router;
