import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth.middleware.js';
import { getAllFunds, recordFund } from './funding.controller.js';

const router = Router();

router.get('/', verifyToken, getAllFunds);
router.post('/', verifyToken, recordFund);

export default router;
