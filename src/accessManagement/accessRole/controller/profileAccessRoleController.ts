import { injectable, inject } from 'inversify';
import { Request, Response, NextFunction } from 'express';
import { HttpStatusCode } from 'axios';
import { ProfileAccessRoleService } from '../services/profileAccessRoleService';
import TYPES from '../../../dependencyManager/types';
import { CustomRequest } from '../../../types/express';
import { ProfileRolesDto } from '../dto/profileAccessRole.dto';

@injectable()
export class ProfileAccessRoleController {
  constructor(
    @inject(TYPES.ProfileAccessRoleService) 
    private profileAccessRoleService: ProfileAccessRoleService,
  ) {}

  /**
   * GET /api/v1/profiles/:profileId/roles
   * Get roles for a profile
   */
  async getProfileRoles(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const profileId: number = parseInt(req.params.profileId, 10);
      const result: ProfileRolesDto = await this.profileAccessRoleService.getProfileRoles(profileId);
      res.status(HttpStatusCode.Ok).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/profiles/:profileId/roles
   * Patch profile roles using JSON Patch
   */
  async patchProfileRoles(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const profileId: number = parseInt(req.params.profileId, 10);
      const operations = req.body;

      const result: ProfileRolesDto = await this.profileAccessRoleService.patchProfileRoles(
        profileId,
        operations,
        profileId,
        profileId,
      );

      res.status(HttpStatusCode.Ok).json(result);
    } catch (error) {
      next(error);
    }
  }
}