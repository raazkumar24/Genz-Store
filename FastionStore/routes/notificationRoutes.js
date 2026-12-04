import express from 'express';
import {
  getAdminNotifications,
  createAdminNotification,
  clearAdminNotifications,
} from '../controllers/notificationController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import adminMiddleware from '../middlewares/adminMiddleware.js';

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get('/', getAdminNotifications);
router.post('/', createAdminNotification);
router.delete('/', clearAdminNotifications);

export default router;
