import { Router, Request, Response, NextFunction } from 'express';
import container from '../../dependencyManager/inversify.config';
import TYPES from '../../dependencyManager/types';
import PublicAuthController from '../controllers/publicAuthController';
import bcrypt from 'bcrypt'
import { loginRequestSchema } from '../schemas/authSchema';
import validatorMiddleware from '../../middlewares/validatorMiddleware';
import { CustomRequest } from '../../types/express';
const router = Router();
const publicAuthController = container.get<PublicAuthController>(
  TYPES.PublicAuthController,
);

router.get('/', (req: Request, res: Response, next: NextFunction) =>
  publicAuthController.authenticate(req, res, next),
);

router.get('/callback', (req: Request, res: Response, next: NextFunction) => {
  return publicAuthController.callbackAuthenticate(req, res, next);
});


router.post(
  '/login',
  validatorMiddleware(loginRequestSchema),
  (req, res, next) =>
    publicAuthController.login(req, res, next),
);

router.get('/passwordGenerate', (req: Request, res: Response, next: NextFunction) => {
  let password = "nextgen123";
  bcrypt.hash(password, 10, function (err, hash) {
    res.json({ passwordHash: hash })
  });
})

export default router;
