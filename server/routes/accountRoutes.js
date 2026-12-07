import express from 'express';
import {
  getMyAccount,
  updateMyProfile,
  updateProfilePhoto,
} from '../controllers/accountController.js';
import {protect} from '../middleware/authMiddleware.js';
import { uploadProfilePhoto } from "../middleware/profilePhotoUpload.js";

const router = express.Router()
router.get('/user', protect, getMyAccount);
router.patch("/profile", protect, updateMyProfile);  
router.post("/profile-photo", protect, uploadProfilePhoto, updateProfilePhoto);
export default router; 