import { Router } from 'express';
import { requireRole, verifyToken } from '../../middlewares/auth.middleware.js';
import {
  getMyProfile,
  listAllUsers,
  searchPublicDonors,
  updateMyProfile,
  updateUserRole,
  updateUserStatus,
} from './users.controller.js';

const router = Router();

router.get('/search', searchPublicDonors);
router.get('/me', verifyToken, getMyProfile);
router.patch('/me', verifyToken, updateMyProfile);

router.get('/', verifyToken, requireRole('admin'), listAllUsers);
router.patch('/:id/status', verifyToken, requireRole('admin'), updateUserStatus);
router.patch('/:id/role', verifyToken, requireRole('admin'), updateUserRole);

export default router;
