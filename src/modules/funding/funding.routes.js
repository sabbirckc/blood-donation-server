import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth.middleware.js';
import {
  createPaymentIntent,
  getAllFunds,
  recordFund,
} from './funding.controller.js';

const router = Router();

router.get('/', verifyToken, getAllFunds);
router.post('/create-payment-intent', verifyToken, createPaymentIntent);
router.post('/', verifyToken, recordFund);

export default router;
