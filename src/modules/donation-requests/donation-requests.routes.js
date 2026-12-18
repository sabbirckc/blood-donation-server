import { Router } from 'express';
import {
  requireActiveUser,
  requireRole,
  verifyToken,
} from '../../middlewares/auth.middleware.js';
import {
  createRequest,
  deleteRequest,
  donateToRequest,
  getAllRequests,
  getMyRequests,
  getPublicPendingRequests,
  getRequestById,
  updateRequest,
  updateRequestStatus,
} from './donation-requests.controller.js';

const router = Router();

router.get('/public', getPublicPendingRequests);
router.get('/mine', verifyToken, getMyRequests);
router.get('/', verifyToken, requireRole('admin', 'volunteer'), getAllRequests);
router.post('/', verifyToken, requireActiveUser, createRequest);

router.get('/:id', verifyToken, getRequestById);
router.patch('/:id', verifyToken, updateRequest);
router.patch('/:id/donate', verifyToken, requireActiveUser, donateToRequest);
router.patch('/:id/status', verifyToken, updateRequestStatus);
router.delete('/:id', verifyToken, deleteRequest);

export default router;
