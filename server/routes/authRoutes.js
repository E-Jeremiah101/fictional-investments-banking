import express from "express";
import {
  register,
  login,
  verifyTransactionPin,
  logout,
  changePassword,
  changeTransactionPin,
  getAdmin,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/login", login);
router.post("/verify-transaction-pin", verifyTransactionPin);
router.post("/logout", logout);
router.post("/change-password", protect, changePassword);
router.post("/change-transaction-pin", protect, changeTransactionPin);

router.get("/me", protect, getAdmin);

export default router;
