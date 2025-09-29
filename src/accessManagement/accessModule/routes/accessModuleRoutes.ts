import { NextFunction, Router, Request, Response } from 'express';
import container from '../../../dependencyManager/inversify.config';
import validatorMiddleware from '../../../middlewares/validatorMiddleware';
import { CustomRequest } from '../../../types/express';
import ModuleController from '../controller/accessModuleController';
import {
  GetModuleHierarchySchema,
  GetModuleByIdHierarchySchema,
  ListModulesSchema,
  CreateModuleSchema,
  GetModuleSchema,
  UpdateModuleSchema,
} from '../schema/accessModuleSchema';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessModuleTypes';

const router = Router();
const moduleController = container.get<ModuleController>(
  ACCESS_MANAGEMENT_TYPES.ModuleController,
);
// GET /api/v1/modules - List modules with filters
router.get(
  '/',
  validatorMiddleware(ListModulesSchema),
  (req: Request, res: Response, next: NextFunction) =>
    moduleController.listModules(req as CustomRequest, res, next),
);

// POST /api/v1/modules - Create a new module
router.post(
  '/',
  validatorMiddleware(CreateModuleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    moduleController.createModule(req as CustomRequest, res, next),
);

// GET /api/v1/modules/hierarchy - Get hierarchy across all modules
router.get(
  '/hierarchy',
  validatorMiddleware(GetModuleHierarchySchema),
  (req: Request, res: Response, next: NextFunction) =>
    moduleController.getModuleHierarchy(req as CustomRequest, res, next),
);

// GET /api/v1/modules/:id - Get a specific module
router.get(
  '/:id',
  validatorMiddleware(GetModuleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    moduleController.getModule(req as CustomRequest, res, next),
);

// PUT /api/v1/modules/:id - Update a module
router.put(
  '/:id',
  validatorMiddleware(UpdateModuleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    moduleController.updateModule(req as CustomRequest, res, next),
);

// DELETE /api/v1/modules/:id - Delete a module
router.delete(
  '/:id',
  validatorMiddleware(GetModuleSchema),
  (req: Request, res: Response, next: NextFunction) =>
    moduleController.deleteModule(req as CustomRequest, res, next),
);

// GET /api/v1/modules/:id/hierarchy - Get hierarchy for specific module
router.get(
  '/:id/hierarchy',
  validatorMiddleware(GetModuleByIdHierarchySchema),
  (req: Request, res: Response, next: NextFunction) =>
    moduleController.getModuleByIdHierarchy(req as CustomRequest, res, next),
);

export default router;
