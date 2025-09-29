import { NextFunction, Router, Request, Response } from 'express';
import { CustomRequest } from '../../../types/express';
import container from '../../../dependencyManager/inversify.config';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessRoleTypes';
import validatorMiddleware from '../../../middlewares/validatorMiddleware';
import jsonPatchMiddleware from '../../../middlewares/jsonPatchMiddleware';
import UserRoleController from '../controller/userRoleController';
import {
  ListUsersSchema,
  CreateUserWithRolesSchema,
  PatchUserRolesSchema,
} from '../schema/accessRoleSchema';

const router = Router();
const userRoleController = container.get<UserRoleController>(
  ACCESS_MANAGEMENT_TYPES.UserRoleController
);

// GET /api/v1/users - List all users with their roles
router.get(
  '/',
  validatorMiddleware(ListUsersSchema),
  (req: Request, res: Response, next: NextFunction) =>
    userRoleController.listUsers(req as CustomRequest, res, next),
);

// POST /api/v1/users - Create a new user with roles
router.post(
  '/',
  validatorMiddleware(CreateUserWithRolesSchema),
  (req: Request, res: Response, next: NextFunction) =>
    userRoleController.createUserWithRoles(req as CustomRequest, res, next),
);

// PATCH /api/v1/users - Patch current user's roles using JSON Patch
router.patch(
  '/',
  jsonPatchMiddleware,
  validatorMiddleware(PatchUserRolesSchema),
  (req: Request, res: Response, next: NextFunction) =>
    userRoleController.patchUserRoles(req as CustomRequest, res, next),
);

export default router;