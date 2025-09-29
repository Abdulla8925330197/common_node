import { injectable, inject } from 'inversify';
import { Request, Response, NextFunction } from 'express';
import { PermissionService } from '../services/permissionService';
import { PermissionHierarchyService } from '../services/permissionHierarchyService';
import { CustomRequest } from '../../../types/express';
import { HttpStatusCode } from 'axios';
import TYPES from '../../../dependencyManager/types';
import ACCESS_MANAGEMENT_TYPES from '../../../dependencyManager/accessRoleTypes';
import { PermissionDto, PermissionListResponseDto } from '../dto/permission.dto';
import { PermissionHierarchyDto } from '../dto/permissionHierarchy.dto';

@injectable()
class PermissionController {
  constructor(
    @inject(ACCESS_MANAGEMENT_TYPES.AccessPermissionService) private permissionService: PermissionService,
    @inject(ACCESS_MANAGEMENT_TYPES.PermissionHierarchyService) private permissionHierarchyService: PermissionHierarchyService
  ) {}

  /**
   * GET /api/v1/permissions
   * List permissions with filtering and pagination
   */
  async listPermissions(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result: PermissionListResponseDto = await this.permissionService.listPermissions(req.query);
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
   * GET /api/v1/permissions/:permissionId
   * Get a single permission
   */
  async getPermission(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const permissionId: number = parseInt(req.params.permissionId, 10);
      const permission: PermissionDto | null = await this.permissionService.getPermissionById(
        permissionId
      );

      if (!permission) {
        res.status(HttpStatusCode.NotFound).json({
          error: 'Permission not found',
        });
        return;
      }

      res.status(HttpStatusCode.Ok).json(permission);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/permissions
   * Create a new permission
   */
  async createPermission(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const currentUser: Express.User | undefined = req.user;
      
      const permission: PermissionDto = await this.permissionService.createPermission({
        ...req.body,
        createdBy: (currentUser as any)?.id || 1,
        updatedBy: (currentUser as any)?.id || 1,
      });

      res.status(HttpStatusCode.Created).json(permission);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/permissions/:permissionId
   * Update a permission
   */
  async updatePermission(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const permissionId: number = parseInt(req.params.permissionId, 10);
      const currentUser: Express.User | undefined = req.user;

      const permission: PermissionDto = await this.permissionService.updatePermission(
        permissionId,
        {
          ...req.body,
          updatedBy: (currentUser as any)?.id || 1,
        }
      );

      res.status(HttpStatusCode.Ok).json(permission);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/permissions/:permissionId
   * Patch a permission using JSON Patch
   */
  async patchPermission(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const permissionId: number = parseInt(req.params.permissionId, 10);
      const currentUser: Express.User | undefined = req.user;
      const operations = req.body;

      const permission: PermissionDto = await this.permissionService.patchPermission(
        permissionId,
        operations,
        (currentUser as any)?.id || 1
      );

      res.status(HttpStatusCode.Ok).json(permission);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/permissions/:permissionId
   * Delete a permission (soft delete)
   */
  async deletePermission(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const permissionId: number = parseInt(req.params.permissionId, 10);
      const currentUser: Express.User | undefined = req.user;

      await this.permissionService.deletePermission(
        permissionId,
        (currentUser as any)?.id || 1
      );

      res.status(HttpStatusCode.NoContent).send();
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/permissions/:permissionId/hierarchy
   * Get permission hierarchy with all nested relationships
   */
  async getPermissionHierarchy(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const permissionId: number = parseInt(req.params.permissionId, 10);
      const hierarchy: PermissionHierarchyDto = await this.permissionHierarchyService.getPermissionHierarchy(
        permissionId
      );

      res.status(HttpStatusCode.Ok).json(hierarchy);
    } catch (error) {
      next(error);
    }
  }
}

export default PermissionController;