import { NextFunction, Router, Request, Response } from 'express';
import { CustomRequest } from '../../../types/express';
import container from '../../../dependencyManager/inversify.config';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessRoleTypes';
import validatorMiddleware from '../../../middlewares/validatorMiddleware';
import jsonPatchMiddleware from '../../../middlewares/jsonPatchMiddleware';
import { ProfileAccessRoleController } from '../controller/profileAccessRoleController';
import {
  GetProfileRolesSchema,
  PatchProfileRolesSchema,
} from '../schema/profileAccessRoleSchema';

const router = Router();
const profileAccessRoleController = container.get<ProfileAccessRoleController>(
  ACCESS_MANAGEMENT_TYPES.ProfileAccessRoleController
);

// GET /api/v1/profiles/:profileId/roles - Get roles for a profile
router.get(
  '/:profileId/roles',
  validatorMiddleware(GetProfileRolesSchema),
  (req: Request, res: Response, next: NextFunction) =>
    profileAccessRoleController.getProfileRoles(req, res, next),
);

// PATCH /api/v1/profiles/:profileId/roles - Update profile roles using JSON Patch
router.patch(
  '/:profileId/roles',
  jsonPatchMiddleware,
  validatorMiddleware(PatchProfileRolesSchema),
  (req: Request, res: Response, next: NextFunction) =>
    profileAccessRoleController.patchProfileRoles(req as CustomRequest, res, next),
);

export default router;