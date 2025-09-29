import { injectable, inject } from 'inversify';
import { Request, Response, NextFunction } from 'express';
import { HttpStatusCode } from 'axios';
import { UserMenuHierarchyService } from '../services/userMenuHierarchyService';
import TYPES from '../../../dependencyManager/types';
import { CustomRequest } from '../../../types/express';
import { AuthUtils } from '../../utils/authUtils';
import { ModuleHierarchyService } from '../../accessModule/services/moduleHierarchyService';
import { UserMenuHierarchyDto } from '../dto/userMenu.dto';

@injectable()
export class UserMenuController {
  constructor(
    @inject(TYPES.UserMenuHierarchyService)
    private userMenuHierarchyService: UserMenuHierarchyService,
    @inject(TYPES.ModuleHierarchyService)
    private moduleHierarchyService: ModuleHierarchyService,
    @inject(TYPES.AuthUtils)
    private authUtils: AuthUtils,
  ) {}

  /**
   * GET /api/v1/users/:userId/menus/hierarchy
   * Get menu hierarchy for a user
   * If the logged-in user is admin or super admin, returns all modules hierarchy
   * Otherwise returns user-specific menu hierarchy based on their permissions
   */
  async getUserMenuHierarchy(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId: number = parseInt(req.params.userId, 10);

      // Get the logged-in user's profile ID
      const loggedInUserProfileId = req.docUser?.profileId || (req.user as any)?.id;

      console.log(`[UserMenuController] getUserMenuHierarchy - Requested userId: ${userId}`);
      console.log(`[UserMenuController] getUserMenuHierarchy - Logged in user profileId: ${loggedInUserProfileId}`);
      console.log(`[UserMenuController] getUserMenuHierarchy - req.docUser:`, req.docUser);
      console.log(`[UserMenuController] getUserMenuHierarchy - req.user:`, req.user);

      if (userId) {
        // Check if the logged-in user is admin or super admin
        console.log(`[UserMenuController] getUserMenuHierarchy - Checking admin status for profileId: ${loggedInUserProfileId}`);
        const isAdminOrSuperAdmin = await this.authUtils.isAdminOrSuperAdmin(userId);

        console.log(`[UserMenuController] getUserMenuHierarchy - Is admin or super admin: ${isAdminOrSuperAdmin}`);

        if (isAdminOrSuperAdmin) {
          console.log(`[UserMenuController] getUserMenuHierarchy - User is admin/super admin, returning module hierarchy`);
          // For admin/super admin users, return the complete module hierarchy
          const moduleHierarchy = await this.moduleHierarchyService.getModuleHierarchy({});

          console.log(`[UserMenuController] getUserMenuHierarchy - Module hierarchy modules count: ${moduleHierarchy.modules?.length || 0}`);

          // Return the module hierarchy in the same format as menu hierarchy
          res.status(HttpStatusCode.Ok).json(moduleHierarchy.modules);
          return;
        } else {
          console.log(`[UserMenuController] getUserMenuHierarchy - User is NOT admin/super admin`);
        }
      } else {
        console.log(`[UserMenuController] getUserMenuHierarchy - No logged in user profile ID found`);
      }

      // For non-admin users, return the user-specific menu hierarchy
      const menuHierarchy: UserMenuHierarchyDto = await this.userMenuHierarchyService.getUserMenuHierarchy(userId);
      res.status(HttpStatusCode.Ok).json(menuHierarchy);
    } catch (error) {
      next(error);
    }
  }
}
