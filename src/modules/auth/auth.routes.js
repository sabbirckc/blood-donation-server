import { Router } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { getAuth } from '../../config/auth.js';
import {
  findUserByIdentifier,
  sanitizeUser,
  signJwtToken,
  verifyToken,
} from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/issue', async (req, res, next) => {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    let userDoc = null;
    if (session?.user) {
      userDoc = await findUserByIdentifier({
        userId: session.user.id,
        email: session.user.email,
      });
    } else if (req.body?.email) {
      // Allow token refresh if Bearer token is already valid
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        return verifyToken(req, res, () => {
          const token = signJwtToken(req.userDoc);
          return res.json({ token, user: req.user });
        });
      }
    }

    if (!userDoc) {
      return res.status(401).json({ message: 'No active BetterAuth session found' });
    }

    const user = sanitizeUser(userDoc);
    const token = signJwtToken(userDoc);
    res.json({ token, user });
  } catch (error) {
    next(error);
  }
});

router.get('/me', verifyToken, (req, res) => {
  const token = signJwtToken(req.userDoc);
  res.json({ user: req.user, token });
});

export default router;
