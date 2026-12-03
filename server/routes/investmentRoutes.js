import express from "express";
import {
  getMyInvestments,
  requestTradingActivation,
} from "../controllers/investmentController.js";
import {
  confirmSimulatedInvestmentFee,
  createInvestmentProfitWithdrawal,
  getMyInvestmentProfitWithdrawals,
} from "../controllers/investmentWithdrawalController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadPaymentReceipt } from "../middleware/paymentReceiptUpload.js";

const router = express.Router();

router.use(protect);
router.get("/", getMyInvestments);
router.post("/activate", requestTradingActivation);
router.post("/withdrawals", createInvestmentProfitWithdrawal);
router.get("/withdrawals", getMyInvestmentProfitWithdrawals);
router.post(
  "/withdrawals/:id/confirm-fee",
  uploadPaymentReceipt,
  confirmSimulatedInvestmentFee,
);

export default router;
