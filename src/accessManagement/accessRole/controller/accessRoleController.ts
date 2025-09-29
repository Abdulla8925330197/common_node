import { injectable, inject } from 'inversify';
import { Request, Response, NextFunction } from 'express';
import { HttpStatusCode } from 'axios';
import { AccessRoleService } from '../services/accessRoleService';
import { CustomRequest } from '../../../types/express';
import TYPES from '../../../dependencyManager/types';
import { AccessRoleListResponseDto, UsersListResponseDto } from '../dto/accessRole.dto';

@injectable()
class AccessRoleController {
  constructor(
    @inject(TYPES.AccessRoleService) private roleService: AccessRoleService,
  ) {}

  /**
   * GET /api/v1/roles
   * List roles with filtering and pagination
   */
  async listRoles(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result: AccessRoleListResponseDto = await this.roleService.listRoles(req.query);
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
   * GET /api/v1/roles/:roleId
   * Get a single role
   */
  async getRole(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const roleId: number = parseInt(req.params.roleId, 10);
      const includePermissions: boolean = req.query.includePermissions === 'true';

      const role = await this.roleService.getRoleById(
        roleId,
        includePermissions,
      );

      if (!role) {
        res.status(HttpStatusCode.NotFound).json({
          error: 'Role not found',
        });
        return;
      }

      res.status(HttpStatusCode.Ok).json(role);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/roles
   * Create a new role
   */
  async createRole(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const profileId: number | undefined = req.docUser?.profileId;

      const role = await this.roleService.createRole({
        ...req.body,
        createdBy: profileId,
        updatedBy: profileId,
      });

      res.status(HttpStatusCode.Created).json(role);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/roles/:roleId
   * Update a role
   */
  async updateRole(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const roleId: number = parseInt(req.params.roleId, 10);
      const profileId: number | undefined = req.docUser?.profileId;

      const role = await this.roleService.updateRole(
        roleId,
        {
          ...req.body,
          updatedBy: profileId,
        }
      );

      res.status(HttpStatusCode.Ok).json(role);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/roles/:roleId
   * Patch a role using JSON Patch
   */
  async patchRole(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const roleId: number = parseInt(req.params.roleId, 10);
      const currentUser = req.user;
      const operations = req.body;

      const role = await this.roleService.patchRole(
        roleId,
        operations,
        (currentUser as any)?.id || 1
      );

      res.status(HttpStatusCode.Ok).json(role);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/roles/:roleId
   * Delete a role (soft delete)
   */
  async deleteRole(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const roleId = parseInt(req.params.roleId, 10);
      const currentUser = req.user;

      await this.roleService.deleteRole(
        roleId,
        (currentUser as any)?.id || 1
      );

      res.status(HttpStatusCode.NoContent).send();
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/roles/:roleId/users
   * Get users by role
   */
  async getUsersByRole(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const roleId: number = parseInt(req.params.roleId, 10);
      const offset: number = parseInt(req.query.offset as string, 10) || 0;
      const limit: number = parseInt(req.query.limit as string, 10) || 10;

      const result: UsersListResponseDto = await this.roleService.getUsersByRole(roleId, {
        offset,
        limit,
      });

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
}

export default AccessRoleController;
