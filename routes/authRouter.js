import express from 'express';
import authControllers from '../controllers/authControllers.js';
import validateBody from '../helpers/validateBody.js';
import authenticate from '../middleware/authenticate.js';
import upload from '../middleware/upload.js';
import {
  authSchema,
  updateSubscriptionSchema,
} from '../schemas/authSchemas.js';

const authRouter = express.Router();

authRouter.post(
  '/register',
  validateBody(authSchema),
  authControllers.register
);

authRouter.post('/login', validateBody(authSchema), authControllers.login);

authRouter.post('/logout', authenticate, authControllers.logout);

authRouter.get('/current', authenticate, authControllers.getCurrent);

authRouter.patch(
  '/subscription',
  authenticate,
  validateBody(updateSubscriptionSchema),
  authControllers.updateSubscription
);

authRouter.patch(
  '/avatars',
  authenticate,
  upload.single('avatar'),
  authControllers.updateAvatar
);

export default authRouter;
