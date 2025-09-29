import { NextFunction, Response } from 'express';
import { inject, injectable } from 'inversify';
import { HttpStatusCode } from 'axios';
import { ModuleService } from '../services/accessModuleService';
import {
  CreateModuleDto,
  UpdateModuleDto,
  ListModulesQueryDto,
  PlacementType,
  ModuleDto,
  ModuleListResponseDto,
  ModuleState,
} from '../dto/accessModule.dto';
import TYPES from '../../../dependencyManager/types';
import { CustomRequest } from '../../../types/express';
import { MESSAGES } from '../../../utils/message';
import { ModuleHierarchyResponse, ModuleHierarchyService } from '../services/moduleHierarchyService';

@injectable()
export class ModuleController {
  constructor(
    @inject(TYPES.ModuleService)
    private readonly moduleService: ModuleService,
    @inject(TYPES.ModuleHierarchyService)
    private readonly hierarchyService: ModuleHierarchyService,
  ) {}

  /**
   * POST /api/v1/modules
   * Create a new module
   */
  async createModule(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const profileId: number | undefined = req.docUser?.profileId;
      const createData: CreateModuleDto = {
        ...req.body,
        createdBy: profileId,
        updatedBy: profileId,
      };

      const module = await this.moduleService.createModule(createData);

      res.status(HttpStatusCode.Created).json({
        message: MESSAGES.ACCESS_MODULE_CREATED_SUCCESSFULLY,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/modules/:id
   * Update an existing module
   */
  async updateModule(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const profileId: number | undefined = req.docUser?.profileId;
      const updateData: UpdateModuleDto = {
        ...req.body,
        updatedBy: profileId,
      };

      const module: ModuleDto = await this.moduleService.updateModule(
        parseInt(req.params.id, 10),
        updateData,
      );

      res.status(HttpStatusCode.Ok).json({
        message: MESSAGES.ACCESS_MODULE_UPDATED_SUCCESSFULLY,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:id
   * Get a specific module by ID
   */
  async getModule(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const module = await this.moduleService.getModuleById(
        parseInt(req.params.id, 10),
      );

      res.status(HttpStatusCode.Ok).json(module);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules
   * List modules with optional filters
   */
  async listModules(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // Handle placements query parameter - can be string or array
      let placements: PlacementType[] | undefined;
      if (req.query.placements) {
        if (Array.isArray(req.query.placements)) {
          placements = req.query.placements as PlacementType[];
        } else {
          placements = [req.query.placements as PlacementType];
        }
      }

      const offset: number =
        req.query.offset !== undefined
          ? parseInt(req.query.offset as string, 10)
          : 0;
      const limit: number =
        req.query.limit !== undefined
          ? parseInt(req.query.limit as string, 10)
          : 10;

      const query: ListModulesQueryDto = {
        placements,
        state: req.query.state as ModuleState,
        parentId: req.query.parentId
          ? parseInt(req.query.parentId as string, 10)
          : undefined,
        includeDeleted: req.query.includeDeleted === 'true',
        offset,
        limit,
      };

      const result: ModuleListResponseDto =
        await this.moduleService.listModules(query);

      const previous: number | null =
        offset > 0 ? Math.max(0, offset - limit) : null;
      const next: number | null =
        offset + limit < result.totalCount ? offset + limit : null;

      res.status(HttpStatusCode.Ok).json({
        pagination: {
          total: result.totalCount,
          offset,
          previous,
          next,
          limit,
        },
        data: result.modules,
      });
    } catch (error: unknown) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/modules/:id
   * Soft delete a module
   */
  async deleteModule(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const profileId: number | undefined = req.docUser?.profileId;
      await this.moduleService.deleteModule(
        parseInt(req.params.id, 10),
        profileId,
      );

      res.status(HttpStatusCode.NoContent).send();
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/hierarchy
   * Get module hierarchy across all modules
   */
  async getModuleHierarchy(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      // Handle placements query parameter - can be string or array
      let placements: PlacementType[] | undefined;
      if (req.query.placements) {
        if (Array.isArray(req.query.placements)) {
          placements = req.query.placements as PlacementType[];
        } else {
          placements = [req.query.placements as PlacementType];
        }
      }
      const result: ModuleHierarchyResponse = await this.hierarchyService.getModuleHierarchy({
        placements,
      });
      res.status(HttpStatusCode.Ok).json({
        data: result.modules,
        totalCount: result.totalCount,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:id/hierarchy
   * Get hierarchy for a specific module
   */
  async getModuleByIdHierarchy(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const moduleId: number = parseInt(req.params.id, 10);
      // Handle placements query parameter - can be string or array
      let placements: PlacementType[] | undefined;
      if (req.query.placements) {
        if (Array.isArray(req.query.placements)) {
          placements = req.query.placements as PlacementType[];
        } else {
          placements = [req.query.placements as PlacementType];
        }
      }
      const result: ModuleHierarchyResponse = await this.hierarchyService.getModuleHierarchyById(
        moduleId,
        { placements },
      );
      res.status(HttpStatusCode.Ok).json({
        data: result.modules,
        totalCount: result.totalCount,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default ModuleController;

function next(error: unknown) {
  throw new Error('Function not implemented.');
}

