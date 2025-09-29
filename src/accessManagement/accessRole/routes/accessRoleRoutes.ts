import { NextFunction, Router, Request, Response } from 'express';
import { CustomRequest } from '../../../types/express';
import container from '../../../dependencyManager/inversify.config';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessRoleTypes';
import validatorMiddleware from '../../../middlewares/validatorMiddleware';
import jsonPatchMiddleware from '../../../middlewares/jsonPatchMiddleware';
import AccessRoleController from '../controller/accessRoleController';
import {
  CreateAccessRoleSchema,
  UpdateAccessRoleSchema,
  ListAccessRolesSchema,
  GetAccessRoleSchema,
  PatchAccessRoleSchema,
  DeleteAccessRoleSchema,
  GetUsersByRoleSchema,
} from '../schema/accessRoleSchema';

const router = Router();
const accessRoleController = container.get<AccessRoleController>(
  ACCESS_MANAGEMENT_TYPES.AccessRoleController
);

// GET /api/v1/roles - List all roles with filters
router.get(
  '/',
  validatorMiddleware(ListAccessRolesSchema),
  (req: Request, res: Response, next: NextFunction) =>
    accessRoleController.listRoles(req, res, next),
);

// POST /api/v1/roles - Create a new role
router.post(
  '/',
  validatorMiddleware(CreateAccessRoleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    accessRoleController.createRole(req as CustomRequest, res, next),
);

// GET /api/v1/roles/:roleId - Get a single role
router.get(
  '/:roleId',
  validatorMiddleware(GetAccessRoleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    accessRoleController.getRole(req as CustomRequest, res, next),
);

// PUT /api/v1/roles/:roleId - Update a role
router.put(
  '/:roleId',
  validatorMiddleware(UpdateAccessRoleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    accessRoleController.updateRole(req as CustomRequest, res, next),
);

// PATCH /api/v1/roles/:roleId - Patch a role using JSON Patch
router.patch(
  '/:roleId',
  jsonPatchMiddleware,
  validatorMiddleware(PatchAccessRoleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    accessRoleController.patchRole(req as CustomRequest, res, next),
);

// DELETE /api/v1/roles/:roleId - Delete a role
router.delete(
  '/:roleId',
  validatorMiddleware(DeleteAccessRoleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    accessRoleController.deleteRole(req as CustomRequest, res, next),
);

// GET /api/v1/roles/:roleId/users - Get users by role
router.get(
  '/:roleId/users',
  validatorMiddleware(GetUsersByRoleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    accessRoleController.getUsersByRole(req as CustomRequest, res, next),
);

export default router;