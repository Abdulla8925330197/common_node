import { NextFunction, Router, Request, Response } from 'express';
import { CustomRequest } from '../../../types/express';
import container from '../../../dependencyManager/inversify.config';
import TYPES from '../../../dependencyManager/types';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessRoleTypes';
import validatorMiddleware from '../../../middlewares/validatorMiddleware';
import roleMiddleware from '../../../middlewares/roleMiddleware';
import jsonPatchMiddleware from '../../../middlewares/jsonPatchMiddleware';
import { AvailableRoles } from '../../../utils/constants';
import PermissionController from '../controller/permissionController';
import {
  CreatePermissionSchema,
  UpdatePermissionSchema,
  ListPermissionsSchema,
  GetPermissionSchema,
  PatchPermissionSchema,
  DeletePermissionSchema,
} from '../schema/permissionSchema';

const router = Router();
const permissionController = container.get<PermissionController>(
  ACCESS_MANAGEMENT_TYPES.AccessPermissionController
);

// GET /api/v1/permissions - List all permissions with filters
router.get(
  '/',
  validatorMiddleware(ListPermissionsSchema),
  (req: Request, res: Response, next: NextFunction) =>
    permissionController.listPermissions(req as CustomRequest, res, next),
);

// POST /api/v1/permissions - Create a new permission
router.post(
  '/',
  validatorMiddleware(CreatePermissionSchema),
  (req: Request, res: Response, next: NextFunction) =>
    permissionController.createPermission(req as CustomRequest, res, next),
);

// GET /api/v1/permissions/:permissionId - Get a single permission
router.get(
  '/:permissionId',
  validatorMiddleware(GetPermissionSchema),
  (req: Request, res: Response, next: NextFunction) =>
    permissionController.getPermission(req as CustomRequest, res, next),
);

// GET /api/v1/permissions/:permissionId/hierarchy - Get permission hierarchy
router.get(
  '/:permissionId/hierarchy',
  validatorMiddleware(GetPermissionSchema),
  (req: Request, res: Response, next: NextFunction) =>
    permissionController.getPermissionHierarchy(req as CustomRequest, res, next),
);

// PUT /api/v1/permissions/:permissionId - Update a permission
router.put(
  '/:permissionId',
  validatorMiddleware(UpdatePermissionSchema),
  (req: Request, res: Response, next: NextFunction) =>
    permissionController.updatePermission(req as CustomRequest, res, next),
);

// PATCH /api/v1/permissions/:permissionId - Patch a permission using JSON Patch
router.patch(
  '/:permissionId',
  jsonPatchMiddleware,
  validatorMiddleware(PatchPermissionSchema),
  (req: Request, res: Response, next: NextFunction) =>
    permissionController.patchPermission(req as CustomRequest, res, next),
);

// DELETE /api/v1/permissions/:permissionId - Delete a permission
router.delete(
  '/:permissionId',
  validatorMiddleware(DeletePermissionSchema),
  (req: Request, res: Response, next: NextFunction) =>
    permissionController.deletePermission(req as CustomRequest, res, next),
);

export default router;