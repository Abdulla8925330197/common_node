import { NextFunction, Router, Request, Response } from 'express';
import { CustomRequest } from '../../../types/express';
import container from '../../../dependencyManager/inversify.config';
import {
  ListFeaturesSchema,
  GetFeatureSchema,
  PatchFeatureSchema,
  GetFeaturesByFeatureGroupSchema,
  CreateFeatureSchema,
  GetFeatureByFeatureGroupSchema,
  UpdateFeatureSchema,
  DeleteFeatureSchema,
} from '../schemas/accessFeatureSchema';
import { validatorMiddleware } from '../../../middlewares/validatorMiddleware';
import { jsonPatchMiddleware } from '../../../middlewares/jsonPatchMiddleware';
import ACCESS_FEATURE_TYPES from '../../../dependencyManager/accessFeatureTypes';
import AccessFeatureController from '../controller/accessFeatureController';

const router = Router();
const featureController = container.get<AccessFeatureController>(
  ACCESS_FEATURE_TYPES.AccessFeatureController,
);

// GET /api/v1/access/features - List all features with filters
router.get(
  '/features',
  validatorMiddleware(ListFeaturesSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.listFeatures(req as CustomRequest, res, next),
);

// GET /api/v1/features/:featureId - Get a single feature
router.get(
  '/features/:featureId',
  validatorMiddleware(GetFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.getFeature(req as CustomRequest, res, next),
);

// PATCH /api/v1/features/:featureId - Patch a feature using JSON Patch
router.patch(
  '/:featureId',
  jsonPatchMiddleware,
  validatorMiddleware(PatchFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.patchFeature(req as CustomRequest, res, next),
);

// Feature routes within feature groups (without module-based prefix)
// GET /api/v1/access/featureGroups/:featureGroupId/features
router.get(
  '/featureGroups/:featureGroupId/features',
  validatorMiddleware(GetFeaturesByFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.getFeaturesByFeatureGroup(
      req as CustomRequest,
      res,
      next,
    ),
);

// POST /api/v1/access/featureGroups/:featureGroupId/features
router.post(
  '/featureGroups/:featureGroupId/features',
  validatorMiddleware(CreateFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.createFeature(req as CustomRequest, res, next),
);

// GET /api/v1/access/featureGroups/:featureGroupId/features/:featureId
router.get(
  '/featureGroups/:featureGroupId/features/:featureId',
  validatorMiddleware(GetFeatureByFeatureGroupSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.getFeatureByFeatureGroup(req as CustomRequest, res, next),
);

// PUT /api/v1/access/featureGroups/:featureGroupId/features/:featureId
router.put(
  '/featureGroups/:featureGroupId/features/:featureId',
  validatorMiddleware(UpdateFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.updateFeature(req as CustomRequest, res, next),
);

// DELETE /api/v1/access/featureGroups/:featureGroupId/features/:featureId
router.delete(
  '/featureGroups/:featureGroupId/features/:featureId',
  validatorMiddleware(DeleteFeatureSchema),
  (req: Request, res: Response, next: NextFunction) =>
    featureController.deleteFeature(req as CustomRequest, res, next),
);

export default router;
 // "db:seed": "npx ts-node src/scripts/load-data/index.ts",
 // "prisma:seed": "ts-node --require tsconfig-paths/register prisma/seed.ts"
