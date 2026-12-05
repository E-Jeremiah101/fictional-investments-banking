import express from 'express';
import { getMyAccount, updateMyProfile } from '../controllers/accountController.js';
import {protect} from '../middleware/authMiddleware.js';

const router = express.Router()
router.get('/user', protect, getMyAccount);
router.patch("/profile", protect, updateMyProfile);  
export default router; 