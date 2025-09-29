import { injectable, inject } from 'inversify';
import { PrismaClient } from '@prisma/client';
import TYPES from '../../dependencyManager/types';
import { AvailableRoles } from '../../utils/constants';
import { CustomRequest } from '../../types/express';

@injectable()
export class AuthUtils {
  constructor(
    @inject(TYPES.PrismaClient) private prisma: PrismaClient
  ) {}

  /**
   * Check if a user has admin role (checks both new and old role systems)
   */
  async isAdmin(profileId: number): Promise<boolean> {
    const profile = await this.prisma.profile.findUnique({
      where: { id: profileId },
      include: {
        // New access management system
        profileAccessRoles: {
          include: {
            role: {
              select: {
                name: true,
                state: true,
              },
            },
          },
        },
        // Old role system
        profileRole: {
          include: {
            role: {
              select: {
                name: true,
                status: {
                  select: {
                    statusName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!profile) {
      return false;
    }

    // Check new access management system
    const hasNewAdminRole = profile.profileAccessRoles.some(
      (roleAssignment) =>
        roleAssignment.role.state === 'ACTIVE' &&
        roleAssignment.role.name.toLowerCase() === AvailableRoles.ADMIN.toLowerCase()
    );

    // Check old role system
    const hasOldAdminRole = profile.profileRole.some(
      (roleAssignment) =>
        roleAssignment.role.status?.statusName === 'Active' &&
        roleAssignment.role.name.toLowerCase() === AvailableRoles.ADMIN.toLowerCase()
    );

    return hasNewAdminRole || hasOldAdminRole;
  }

  /**
   * Check if a user has super admin role (checks both new and old role systems)
   */
  async isSuperAdmin(profileId: number): Promise<boolean> {
    const profile = await this.prisma.profile.findUnique({
      where: { id: profileId },
      include: {
        // New access management system
        profileAccessRoles: {
          include: {
            role: {
              select: {
                name: true,
                state: true,
              },
            },
          },
        },
        // Old role system
        profileRole: {
          include: {
            role: {
              select: {
                name: true,
                status: {
                  select: {
                    statusName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!profile) {
      return false;
    }

    // Check new access management system
    const hasNewSuperAdminRole = profile.profileAccessRoles.some(
      (roleAssignment) =>
        roleAssignment.role.state === 'ACTIVE' &&
        roleAssignment.role.name.toLowerCase() === AvailableRoles.SUPER_ADMIN.toLowerCase()
    );

    // Check old role system
    const hasOldSuperAdminRole = profile.profileRole.some(
      (roleAssignment) =>
        roleAssignment.role.status?.statusName === 'Active' &&
        roleAssignment.role.name.toLowerCase() === AvailableRoles.SUPER_ADMIN.toLowerCase()
    );

    return hasNewSuperAdminRole || hasOldSuperAdminRole;
  }

  /**
   * Check if a user has either admin or super admin role (checks both new and old role systems)
   */
  async isAdminOrSuperAdmin(profileId: number): Promise<boolean> {
    console.log(`[AuthUtils] isAdminOrSuperAdmin - Checking for profileId: ${profileId}`);
    
    const profile = await this.prisma.profile.findUnique({
      where: { id: profileId },
      include: {
        // New access management system
        profileAccessRoles: {
          include: {
            role: {
              select: {
                name: true,
                state: true,
              },
            },
          },
        },
        // Old role system
        profileRole: {
          include: {
            role: {
              select: {
                name: true,
                status: {
                  select: {
                    statusName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!profile) {
      console.log(`[AuthUtils] isAdminOrSuperAdmin - Profile not found for ID: ${profileId}`);
      return false;
    }

    console.log(`[AuthUtils] isAdminOrSuperAdmin - Profile found`);
    console.log(`[AuthUtils] isAdminOrSuperAdmin - profileAccessRoles count: ${profile.profileAccessRoles?.length || 0}`);
    console.log(`[AuthUtils] isAdminOrSuperAdmin - profileRole count: ${profile.profileRole?.length || 0}`);

    // Log new access roles
    if (profile.profileAccessRoles?.length > 0) {
      console.log(`[AuthUtils] isAdminOrSuperAdmin - New access roles:`);
      profile.profileAccessRoles.forEach(roleAssignment => {
        console.log(`  - Role: ${roleAssignment.role.name}, State: ${roleAssignment.role.state}`);
      });
    }

    // Log old roles
    if (profile.profileRole?.length > 0) {
      console.log(`[AuthUtils] isAdminOrSuperAdmin - Old roles:`);
      profile.profileRole.forEach(roleAssignment => {
        console.log(`  - Role: ${roleAssignment.role.name}, Status: ${roleAssignment.role.status?.statusName}`);
      });
    }

    // Check new access management system
    const hasNewAdminRole = profile.profileAccessRoles.some(
      (roleAssignment) =>
        roleAssignment.role.state === 'ACTIVE' &&
        (roleAssignment.role.name.toLowerCase() === AvailableRoles.ADMIN.toLowerCase() ||
         roleAssignment.role.name.toLowerCase() === AvailableRoles.SUPER_ADMIN.toLowerCase())
    );

    console.log(`[AuthUtils] isAdminOrSuperAdmin - Has new admin role: ${hasNewAdminRole}`);

    // Check old role system
    const hasOldAdminRole = profile.profileRole.some(
      (roleAssignment) =>
        roleAssignment.role.status?.statusName === 'Active' &&
        (roleAssignment.role.name.toLowerCase() === AvailableRoles.ADMIN.toLowerCase() ||
         roleAssignment.role.name.toLowerCase() === AvailableRoles.SUPER_ADMIN.toLowerCase())
    );

    console.log(`[AuthUtils] isAdminOrSuperAdmin - Has old admin role: ${hasOldAdminRole}`);
    console.log(`[AuthUtils] isAdminOrSuperAdmin - Final result: ${hasNewAdminRole || hasOldAdminRole}`);

    return hasNewAdminRole || hasOldAdminRole;
  }

  /**
   * Get all active roles for a user (checks both new and old role systems)
   */
  async getUserRoles(profileId: number): Promise<string[]> {
    const profile = await this.prisma.profile.findUnique({
      where: { id: profileId },
      include: {
        // New access management system
        profileAccessRoles: {
          include: {
            role: {
              select: {
                name: true,
                state: true,
              },
            },
          },
        },
        // Old role system
        profileRole: {
          include: {
            role: {
              select: {
                name: true,
                status: {
                  select: {
                    statusName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!profile) {
      return [];
    }

    const roleNames = new Set<string>();

    // Get roles from new access management system
    profile.profileAccessRoles
      .filter((roleAssignment) => roleAssignment.role.state === 'ACTIVE')
      .forEach((roleAssignment) => roleNames.add(roleAssignment.role.name));

    // Get roles from old role system
    profile.profileRole
      .filter((roleAssignment) => roleAssignment.role.status?.statusName === 'Active')
      .forEach((roleAssignment) => roleNames.add(roleAssignment.role.name));

    return Array.from(roleNames);
  }

  /**
   * Check if user has a specific role (checks both new and old role systems)
   */
  async hasRole(profileId: number, roleName: string): Promise<boolean> {
    const profile = await this.prisma.profile.findUnique({
      where: { id: profileId },
      include: {
        // New access management system
        profileAccessRoles: {
          include: {
            role: {
              select: {
                name: true,
                state: true,
              },
            },
          },
        },
        // Old role system
        profileRole: {
          include: {
            role: {
              select: {
                name: true,
                status: {
                  select: {
                    statusName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!profile) {
      return false;
    }

    // Check new access management system
    const hasNewRole = profile.profileAccessRoles.some(
      (roleAssignment) =>
        roleAssignment.role.state === 'ACTIVE' &&
        roleAssignment.role.name.toLowerCase() === roleName.toLowerCase()
    );

    // Check old role system
    const hasOldRole = profile.profileRole.some(
      (roleAssignment) =>
        roleAssignment.role.status?.statusName === 'Active' &&
        roleAssignment.role.name.toLowerCase() === roleName.toLowerCase()
    );

    return hasNewRole || hasOldRole;
  }
}

/**
 * Middleware to check if user is admin
 */
export const requireAdmin = (authUtils: AuthUtils) => {
  return async (req: CustomRequest, res: any, next: any) => {
    try {
      const profileId = req.docUser?.profileId || (req.user as any)?.id;
      
      if (!profileId) {
        return res.status(401).json({ message: 'Unauthorized: No user profile found' });
      }

      const isAdmin = await authUtils.isAdmin(profileId);
      
      if (!isAdmin) {
        return res.status(403).json({ message: 'Access denied: Admin role required' });
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: 'Error checking admin permissions' });
    }
  };
};

/**
 * Middleware to check if user is super admin
 */
export const requireSuperAdmin = (authUtils: AuthUtils) => {
  return async (req: CustomRequest, res: any, next: any) => {
    try {
      const profileId = req.docUser?.profileId || (req.user as any)?.id;
      
      if (!profileId) {
        return res.status(401).json({ message: 'Unauthorized: No user profile found' });
      }

      const isSuperAdmin = await authUtils.isSuperAdmin(profileId);
      
      if (!isSuperAdmin) {
        return res.status(403).json({ message: 'Access denied: Super Admin role required' });
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: 'Error checking super admin permissions' });
    }
  };
};

/**
 * Middleware to check if user is either admin or super admin
 */
export const requireAdminOrSuperAdmin = (authUtils: AuthUtils) => {
  return async (req: CustomRequest, res: any, next: any) => {
    try {
      const profileId = req.docUser?.profileId || (req.user as any)?.id;
      
      if (!profileId) {
        return res.status(401).json({ message: 'Unauthorized: No user profile found' });
      }

      const isAdminOrSuperAdmin = await authUtils.isAdminOrSuperAdmin(profileId);
      
      if (!isAdminOrSuperAdmin) {
        return res.status(403).json({ message: 'Access denied: Admin or Super Admin role required' });
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: 'Error checking admin permissions' });
    }
  };
};