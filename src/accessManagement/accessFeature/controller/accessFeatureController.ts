import { injectable, inject } from 'inversify';
import { Request, Response, NextFunction } from 'express';
import { CustomRequest } from '../../../types/express';
import { HttpStatusCode } from 'axios';
import TYPES from '../../../dependencyManager/types';
import { AccessFeatureService } from '../service/accessFeatureService';
import { MESSAGES } from '../../../utils/message';
import {FeatureDto, FeatureListResponseDto,
FeatureWithGroupDto,
} from '../dto/accessFeature.dto';
import { Operation } from 'fast-json-patch';

@injectable()
class AccessFeatureController {
  constructor(
    @inject(TYPES.AccessFeatureService)
    private featureService: AccessFeatureService,
  ) {}

  /**
   * GET /api/v1/features
   * List features with filtering
   */
  async listFeatures(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    
    try {
      const result: FeatureListResponseDto = await this.featureService.listFeatures(req.query);
      const offset: number = result.offset ?? 0;
      const limit: number = result.limit ?? 10;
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
   * GET /api/v1/features/:featureId
   * Get a single feature
   */
  async getFeature(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    
    try {
      const featureId:number = parseInt(req.params.featureId, 10);
      
      const feature: FeatureWithGroupDto | null = await this.featureService.getFeatureById(featureId);

      if (!feature) {
        res.status(HttpStatusCode.NotFound).json({
          error: MESSAGES.FEATURE_NOT_FOUND,
        });
        return;
      }

      res.status(HttpStatusCode.Ok).json(feature);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/featureGroups/:featureGroupId/features
   * Get features for a specific feature group
   */
  async getFeaturesByFeatureGroup(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const result: FeatureListResponseDto = await this.featureService.getFeaturesByFeatureGroup(
        featureGroupId,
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
   * POST /api/v1/featureGroups/:featureGroupId/features
   * Create a new feature in a feature group
   */
  async createFeature(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const profileId: number | undefined = req.docUser?.profileId;

      const feature: FeatureDto = await this.featureService.createFeature(featureGroupId, {
        ...req.body,
        featureGroupId,
        createdBy: profileId,
        updatedBy: profileId,
      });

      res.status(HttpStatusCode.Created).json(feature);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/featureGroups/:featureGroupId/features/:featureId
   * Get a specific feature within a feature group
   */
  async getFeatureByFeatureGroup(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const featureId:number = parseInt(req.params.featureId, 10);

      const feature: FeatureDto | null = await this.featureService.getFeatureByFeatureGroup(
        featureGroupId,
        featureId,
      );

      if (!feature) {
        res.status(HttpStatusCode.NotFound).json({
          error: MESSAGES.FEATURE_NOT_FOUND_IN_GROUP,
        });
        return;
      }

      res.status(HttpStatusCode.Ok).json(feature);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/featureGroups/:featureGroupId/features/:featureId
   * Update a feature
   */
  async updateFeature(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const featureId:number = parseInt(req.params.featureId, 10);
      const profileId: number | undefined = req.docUser?.profileId;

      const feature: FeatureDto = await this.featureService.updateFeature(
        featureGroupId,
        featureId,
        {
          ...req.body,
          updatedBy: profileId,
        },
      );

      res.status(HttpStatusCode.Ok).json(feature);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/features/:featureId
   * Patch a feature using JSON Patch
   */
  async patchFeature(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureId: number = parseInt(req.params.featureId, 10);
      const currentUser: Express.User | undefined = req.user;
      const operations : Operation[] = req.body;
      const profileId = req.docUser?.profileId;

      const feature: FeatureDto = await this.featureService.patchFeature(
        featureId,
        operations,
        profileId,
      );

      res.status(HttpStatusCode.Ok).json(feature);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/featureGroups/:featureGroupId/features/:featureId
   * Delete a feature (soft delete)
   */
  async deleteFeature(
    req: CustomRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const featureGroupId:number = parseInt(req.params.featureGroupId, 10);
      const featureId:number = parseInt(req.params.featureId, 10);

      await this.featureService.deleteFeature(
        featureGroupId,
        featureId,
      );

      res.status(HttpStatusCode.NoContent).send();
    } catch (error) {
      next(error);
    }
  }
}

export default AccessFeatureController;
