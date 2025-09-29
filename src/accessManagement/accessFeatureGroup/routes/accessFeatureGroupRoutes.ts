import { NextFunction, Router, Request, Response } from 'express';
import { CustomRequest } from '../../../types/express';
import container from '../../../dependencyManager/inversify.config';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessFeatureTypes';
import validatorMiddleware from '../../../middlewares/validatorMiddleware';
import jsonPatchMiddleware from '../../../middlewares/jsonPatchMiddleware';

import FeatureGroupController from '../controller/accessFeatureGroupController';
import AccessFeatureController from '../../accessFeature/controller/accessFeatureController';
import {
  GetFeaturesByFeatureGroupSchema,
  CreateFeatureSchema,
  GetFeatureByFeatureGroupSchema,
  UpdateFeatureSchema,
  DeleteFeatureSchema,
} from '../../../accessManagement/accessFeature/schemas/accessFeatureSchema';
import {
  CreateFeatureGroupSchema,
  UpdateFeatureGroupSchema,
  ListFeatureGroupsSchema,
  GetFeatureGroupsByModuleSchema,
  GetFeatureGroupByModuleSchema,
  GetFeatureGroupHierarchySchema,
  GetFeatureGroupByIdHierarchySchema,
  DeleteFeatureGroupSchema,
  PatchFeatureGroupSchema,
  GetFeatureGroupSchema,
} from '../schema/accessFeatureGroupSchema';

const router = Router();
const featureGroupController = container.get<FeatureGroupController>(
  ACCESS_MANAGEMENT_TYPES.AccessFeatureGroupController,
);
const featureController = container.get<AccessFeatureController>(
  ACCESS_MANAGEMENT_TYPES.AccessFeatureController,
);

// GET /api/v1/access/modules/:moduleId/featureGroups - List feature groups for a module
router.get(
  '/modules/:moduleId/featureGroups',
  validatorMiddleware(GetFeatureGroupsByModuleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.getFeatureGroupsByModule(req as CustomRequest, res, next),
);

// GET /api/v1/access/featureGroups - List feature groups for a module
router.get(
  '/featureGroups',
  validatorMiddleware(ListFeatureGroupsSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.listFeatureGroups(req as CustomRequest, res, next),
);

// POST /api/v1/access/modules/:moduleId/featureGroups - Create a feature group in a module
router.post(
  '/modules/:moduleId/featureGroups',
  validatorMiddleware(CreateFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.createFeatureGroup(req as CustomRequest, res, next),
);

// GET /api/v1/access/modules/:moduleId/featureGroups/hierarchy - Get feature group hierarchy for a module
router.get(
  '/modules/:moduleId/featureGroups/hierarchy',
  validatorMiddleware(GetFeatureGroupHierarchySchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.getFeatureGroupHierarchy(req as CustomRequest, res, next),
);

// GET /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId - Get a specific feature group in a module
router.get(
  '/modules/:moduleId/featureGroups/:featureGroupId',
  validatorMiddleware(GetFeatureGroupByModuleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.getFeatureGroupByModule(req as CustomRequest, res, next),
);

// GET /api/v1/access/featureGroups/:featureGroupId - Get a specific feature group in a module
router.get(
  '/featureGroups/:featureGroupId',
  validatorMiddleware(GetFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.getFeatureGroup(req as CustomRequest, res, next),
);

// GET /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId/hierarchy - Get hierarchy for a specific feature group
router.get(
  '/modules/:moduleId/featureGroups/:featureGroupId/hierarchy',
  validatorMiddleware(GetFeatureGroupByIdHierarchySchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.getFeatureGroupByIdHierarchy(req as CustomRequest, res, next),
);

// PUT /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId - Update a feature group
router.put(
  '/modules/:moduleId/featureGroups/:featureGroupId',
  validatorMiddleware(UpdateFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.updateFeatureGroup(req as CustomRequest, res, next),
);

// DELETE /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId - Delete a feature group
router.delete(
  '/modules/:moduleId/featureGroups/:featureGroupId',
  validatorMiddleware(DeleteFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.deleteFeatureGroup(req as CustomRequest, res, next),
);

// PATCH /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId - Patch a feature group using JSON Patch
router.patch(
  '/modules/:moduleId/featureGroups/:featureGroupId',
  jsonPatchMiddleware,
  validatorMiddleware(PatchFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureGroupController.patchFeatureGroup(req as CustomRequest, res, next),
);

// Feature routes within feature groups (module-based)
// GET /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId/features
router.get(
  '/modules/:moduleId/featureGroups/:featureGroupId/features',
  validatorMiddleware(GetFeaturesByFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.getFeaturesByFeatureGroup(
      req as CustomRequest,
      res,
      next,
    ),
);

// POST /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId/features
router.post(
  '/modules/:moduleId/featureGroups/:featureGroupId/features',
  validatorMiddleware(CreateFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.createFeature(req as CustomRequest, res, next),
);

// GET /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId/features/:featureId
router.get(
  '/modules/:moduleId/featureGroups/:featureGroupId/features/:featureId',
  validatorMiddleware(GetFeatureByFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.getFeatureByFeatureGroup(req as CustomRequest, res, next),
);

// PUT /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId/features/:featureId
router.put(
  '/modules/:moduleId/featureGroups/:featureGroupId/features/:featureId',
  validatorMiddleware(UpdateFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.updateFeature(req as CustomRequest, res, next),
);

// DELETE /api/v1/access/modules/:moduleId/featureGroups/:featureGroupId/features/:featureId
router.delete(
  '/modules/:moduleId/featureGroups/:featureGroupId/features/:featureId',
  validatorMiddleware(DeleteFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.deleteFeature(req as CustomRequest, res, next),
);

export default router;
