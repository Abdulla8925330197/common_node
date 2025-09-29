import { injectable, inject } from 'inversify';
import { PrismaClient, Prisma } from '@prisma/client';
import TYPES from '../../../dependencyManager/types';

@injectable()
export class AccessPermissionRepository {
  constructor(@inject(TYPES.PrismaClient) public prisma: PrismaClient) {}

  /**
   * Get the default include for permission queries
   */
  private getPermissionInclude() {
    return {
      accessPermissionTags: true,
      accessPermissionNotifications: true,
      accessPermissionLinks: true,
      createdByProfile: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: {
            take: 1,
            select: {
              emailAddress: true,
            },
          },
        },
      },
      updatedByProfile: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: {
            take: 1,
            select: {
              emailAddress: true,
            },
          },
        },
      },
      accessPermissionRoles: {
        include: {
          role: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      accessPermissionGroups: {
        include: {
          permissionGroup: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      accessPermissionFeatures: {
        include: {
          feature: {
            include: {
              featureGroup: {
                include: {
                  module: true,
                  parent: true,
                  children: true,
                },
              },
            },
          },
          actions: {
            include: {
              action: true,
            },
          },
        },
      },
    };
  }

  /**
   * Create a permission
   */
  async createPermission(
    data: Prisma.accessPermissionCreateInput
  ): Promise<any> {
    return await this.prisma.accessPermission.create({
      data,
      include: this.getPermissionInclude(),
    });
  }

  /**
   * Update a permission
   */
  async updatePermission(
    id: number,
    data: Prisma.accessPermissionUpdateInput
  ): Promise<any> {
    return await this.prisma.accessPermission.update({
      where: { id },
      data,
      include: this.getPermissionInclude(),
    });
  }

  /**
   * Get permissions with filtering and pagination
   */
  async getPermissions(
    options: {
      type?: string;
      state?: string;
      roleId?: number;
      permissionGroupId?: number;
      includeDeleted?: boolean;
      offset?: number;
      limit?: number;
    }
  ): Promise<{ permissions: any[]; total: number }> {
    const whereClause: Prisma.accessPermissionWhereInput = {
      ...(options.type && { type: options.type }),
      ...(options.state && { state: options.state }),
    };

    // Filter by role
    if (options.roleId) {
      whereClause.accessPermissionRoles = {
        some: {
          roleId: options.roleId,
        },
      };
    }

    // Filter by permission group
    if (options.permissionGroupId) {
      whereClause.accessPermissionGroups = {
        some: {
          permissionGroupId: options.permissionGroupId,
        },
      };
    }

    const offset = Number(options.offset) || 0;
    const limit = Number(options.limit) || 10;

    const [permissions, total] = await Promise.all([
      this.prisma.accessPermission.findMany({
        where: whereClause,
        include: this.getPermissionInclude(),
        skip: offset,
        take: limit,
        orderBy: [
          { createdAt: 'desc' },
          { id: 'desc' },
        ],
      }),
      this.prisma.accessPermission.count({ where: whereClause }),
    ]);

    // Debug logging
    console.log('=== DEBUG: Permissions from Prisma ===');
    console.log('Total permissions found:', permissions.length);
    permissions.forEach((permission, index) => {
      console.log(`Permission ${index + 1}:`, {
        id: permission.id,
        name: permission.name,
        accessPermissionFeaturesCount: permission.accessPermissionFeatures?.length || 0
      });
      
      if (permission.accessPermissionFeatures) {
        permission.accessPermissionFeatures.forEach((pf: any, pfIndex: number) => {
          console.log(`  Feature ${pfIndex + 1}:`, {
            featureId: pf.featureId,
            feature: pf.feature ? {
              id: pf.feature.id,
              name: pf.feature.name,
              featureGroupId: pf.feature.featureGroupId
            } : 'NULL',
            actionsCount: pf.actions?.length || 0
          });
        });
      }
    });
    console.log('=== END DEBUG ===');

    return { permissions, total };
  }

  /**
   * Get a single permission by ID
   */
  async getPermissionById(permissionId: number): Promise<any | null> {
    return await this.prisma.accessPermission.findFirst({
      where: {
        id: permissionId,
      },
      include: this.getPermissionInclude(),
    });
  }

  /**
   * Check if a permission already exists for the combination
   */
  async isPermissionExists(
    moduleId: number,
    featureGroupId: number,
    featureId: number,
    actionId: number,
    excludeId?: number
  ): Promise<boolean> {
    const where: Prisma.accessPermissionWhereInput = {
      accessPermissionFeatures: {
        some: {
          featureId,
          feature: {
            featureGroupId,
            featureGroup: {
              moduleId,
            },
          },
          actions: {
            some: {
              actionId,
            },
          },
        },
      },
    };

    if (excludeId) {
      where.id = { not: excludeId };
    }

    const count = await this.prisma.accessPermission.count({ where });
    return count > 0;
  }

  /**
   * Delete a permission (soft delete)
   */
  async deletePermission(
    permissionId: number,
    deletedBy: number
  ): Promise<void> {
    await this.prisma.accessPermission.update({
      where: { id: permissionId },
      data: {
      },
    });
  }

  /**
   * Get permissions by IDs
   */
  async getPermissionsByIds(permissionIds: number[]): Promise<any[]> {
    return await this.prisma.accessPermission.findMany({
      where: {
        id: { in: permissionIds },
      },
      include: this.getPermissionInclude(),
    });
  }
}
