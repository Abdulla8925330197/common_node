import { NextFunction, Router, Request, Response } from 'express';
import container from '../../../dependencyManager/inversify.config';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessRoleTypes';
import { UserMenuController } from '../controller/userMenuController';

const router = Router();
const userMenuController = container.get<UserMenuController>(
  ACCESS_MANAGEMENT_TYPES.UserMenuController
);

// GET /api/v1/users/:userId/menus/hierarchy - Get user menu hierarchy
router.get(
  '/:userId/menus/hierarchy',
  (req: Request, res: Response, next: NextFunction) =>
    userMenuController.getUserMenuHierarchy(req, res, next),
);

export default router;