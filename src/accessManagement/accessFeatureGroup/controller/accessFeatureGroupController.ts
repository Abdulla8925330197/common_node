import { injectable, inject } from 'inversify';
import { Request, Response, NextFunction } from 'express';
import { FeatureGroupService } from '../services/accessFeatureGroupService';
import { CustomRequest } from '../../../types/express';
import { HttpStatusCode } from 'axios';
import TYPES from '../../../dependencyManager/types';
import { MESSAGES } from '../../../utils/message';
import {
  FeatureGroupListResponseDto,
  FeatureGroupDto,
  FeatureGroupHierarchyResponseDto,
  FeatureGroupWithFeaturesDto,
  FeatureGroupHierarchyNode,
} from '../dto/accessFeatureGroup.dto';

@injectable()
class AccessFeatureGroupController {
  constructor(
    @inject(TYPES.AccessFeatureGroupService)
    private featureGroupService: FeatureGroupService,
  ) {}

  /**
   * GET /api/v1/featureGroups
   * List feature groups with filtering
   */
  async listFeatureGroups(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result: FeatureGroupListResponseDto = await this.featureGroupService.listFeatureGroups(
        req.query,
      );
      const offset:number = result.offset ?? 0;
      const limit:number = result.limit ?? 10;
      res.status(HttpStatusCode.Ok).json({
        pagination: {
          total: result.totalCount,
          offset,
          previous: offset > 0 ? Math.max(0, offset - limit) : null,
          next: offset + limit < result.totalCount ? offset + limit : null,
          limit,
        },
        data: result.data,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/featureGroups/:featureGroupId
   * Get a single feature group
   */
  async getFeatureGroup(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const featureGroup:FeatureGroupDto | null =
        await this.featureGroupService.getFeatureGroupById(featureGroupId);

      if (!featureGroup) {
        res.status(HttpStatusCode.NotFound).json({
          error: MESSAGES.FEATURE_GROUP_NOT_FOUND,
        });
        return;
      }

      res.status(HttpStatusCode.Ok).json(featureGroup);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:moduleId/featureGroups
   * Get feature groups for a specific module
   */
  async getFeatureGroupsByModule(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const moduleId:number = parseInt(req.params.moduleId, 10);
      const result:FeatureGroupListResponseDto = await this.featureGroupService.getFeatureGroupsByModule(
        moduleId,
        req.query,
      );
      const offset:number = result.offset ?? 0;
      const limit:number = result.limit ?? 10;
      res.status(HttpStatusCode.Ok).json({
        pagination: {
          total: result.totalCount,
          offset,
          previous: offset > 0 ? Math.max(0, offset - limit) : null,
          next: offset + limit < result.totalCount ? offset + limit : null,
          limit,
        },
        data: result.data,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/modules/:moduleId/featureGroups
   * Create a new feature group in a module
   */
  async createFeatureGroup(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const moduleId:number = parseInt(req.params.moduleId, 10);
      const currentUser: Express.User | undefined = req.user;
      const profileId: number | undefined = req.docUser?.profileId;

      const featureGroup:FeatureGroupDto = await this.featureGroupService.createFeatureGroup(
        moduleId,
        {
          ...req.body,
          createdBy: profileId,
          updatedBy: profileId,
        },
      );

      res.status(HttpStatusCode.Created).json(featureGroup);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:moduleId/featureGroups/hierarchy
   * Get feature group hierarchy for a module
   */
  async getFeatureGroupHierarchy(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const moduleId:number = parseInt(req.params.moduleId, 10);
      const { placements } = req.query;

      const result:FeatureGroupHierarchyResponseDto = await this.featureGroupService.getFeatureGroupHierarchy(
        moduleId,
        { placements: placements as string[] },
      );

      res.status(HttpStatusCode.Ok).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:moduleId/featureGroups/:featureGroupId
   * Get a specific feature group within a module
   */
  async getFeatureGroupByModule(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const moduleId:number = parseInt(req.params.moduleId, 10);
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);

      const featureGroup:FeatureGroupWithFeaturesDto | null =
        await this.featureGroupService.getFeatureGroupByModule(
          moduleId,
          featureGroupId,
        );

      if (!featureGroup) {
        res.status(HttpStatusCode.NotFound).json({
          error: MESSAGES.FEATURE_GROUP_NOT_FOUND_IN_THE_SPECIFIED_MODULE,
        });
        return;
      }

      res.status(HttpStatusCode.Ok).json(featureGroup);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:moduleId/featureGroups/:featureGroupId/hierarchy
   * Get hierarchy for a specific feature group
   */
  async getFeatureGroupByIdHierarchy(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const moduleId:number = parseInt(req.params.moduleId, 10);
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);

      const hierarchy:FeatureGroupHierarchyNode | null =
        await this.featureGroupService.getFeatureGroupByIdHierarchy(
          moduleId,
          featureGroupId,
        );

      if (!hierarchy) {
        res.status(HttpStatusCode.NotFound).json({
          error: MESSAGES.FEATURE_GROUP_NOT_FOUND,
        });
        return;
      }

      res.status(HttpStatusCode.Ok).json({
        featureGroup: hierarchy,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/modules/:moduleId/featureGroups/:featureGroupId
   * Update a feature group
   */
  async updateFeatureGroup(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const moduleId: number = parseInt(req.params.moduleId, 10);
      const featureGroupId: number = parseInt(req.params.featureGroupId, 10);
      const currentUser: Express.User | undefined = req.user;
      const profileId: number | undefined = req.docUser?.profileId;

      const featureGroup = await this.featureGroupService.updateFeatureGroup(
        moduleId,
        featureGroupId,
        {
          ...req.body,
          updatedBy: profileId,
        },
      );

      res.status(HttpStatusCode.Ok).json(featureGroup);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/featureGroups/:featureGroupId
   * Patch a feature group using JSON Patch
   */
  async patchFeatureGroup(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const operations = req.body;
      const currentUser = req.docUser?.profileId;

      const featureGroup = await this.featureGroupService.patchFeatureGroup(
        featureGroupId,
        operations,
        currentUser,
      );

      res.status(HttpStatusCode.Ok).json(featureGroup);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/modules/:moduleId/featureGroups/:featureGroupId
   * Delete a feature group (soft delete)
   */
  async deleteFeatureGroup(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const moduleId:number = parseInt(req.params.moduleId, 10);
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const currentUser: Express.User | undefined = req.user;

      await this.featureGroupService.deleteFeatureGroup(
        moduleId,
        featureGroupId,
      );

      res.status(HttpStatusCode.NoContent).send();
    } catch (error) {
      next(error);
    }
  }
}

export default AccessFeatureGroupController;
