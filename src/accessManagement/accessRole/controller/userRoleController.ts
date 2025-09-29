import { injectable, inject } from 'inversify';
import { Request, Response, NextFunction } from 'express';
import { UserRoleService } from '../services/userRoleService';
import { CustomRequest } from '../../../types/express';
import { HttpStatusCode } from 'axios';
import TYPES from '../../../dependencyManager/types';
import { UsersListResponseDto, UserWithRolesDto } from '../dto/accessRole.dto';

@injectable()
class UserRoleController {
  constructor(
    @inject(TYPES.UserRoleService) private userRoleService: UserRoleService
  ) {}

  /**
   * GET /api/v1/users
   * List all users with their roles
   */
  async listUsers(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const offset: number = parseInt(req.query.offset as string, 10) || 0;
      const limit: number = parseInt(req.query.limit as string, 10) || 10;

      const result: UsersListResponseDto = await this.userRoleService.listUsers({ offset, limit });
      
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
   * POST /api/v1/users
   * Create a new user with roles
   */
  async createUserWithRoles(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const profileId: number | undefined = req.docUser?.profileId;
      
      const user = await this.userRoleService.createUserWithRoles({
        ...req.body,
        createdBy: profileId,
        updatedBy: profileId,
      });

      res.status(HttpStatusCode.Created).json(user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/users
   * Patch a user's roles using JSON Patch
   */
  async patchUserRoles(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const currentUserId = (req.user as any)?.id || 1;
      const operations = req.body;

      const user: UserWithRolesDto = await this.userRoleService.patchUserRoles(
        currentUserId,
        operations,
        currentUserId
      );

      res.status(HttpStatusCode.Ok).json(user);
    } catch (error) {
      next(error);
    }
  }
}

export default UserRoleController;