import { Router } from 'express';
import { askBloodChatbot } from './chatbot.controller.js';

const router = Router();

router.post('/', askBloodChatbot);

export default router;
