import { injectable, inject } from 'inversify';
import { PrismaClient, Prisma } from '@prisma/client';
import TYPES from '../../../dependencyManager/types';

@injectable()
export class AccessRoleRepository {
  constructor(@inject(TYPES.PrismaClient) public prisma: PrismaClient) {}

  /**
   * Create a role
   */
  async createRole(data: Prisma.accessRoleCreateInput): Promise<any> {
    return this.prisma.accessRole.create({
      data,
      include: this.getFullInclude(),
    });
  }

  /**
   * Update a role
   */
  async updateRole(
    id: number,
    data: Prisma.accessRoleUpdateInput,
  ): Promise<any> {
    return this.prisma.accessRole.update({
      where: { id },
      data,
      include: this.getFullInclude(),
    });
  }

  /**
   * Get roles with filtering and pagination
   */
  async getRoles(options: {
    accessType?: string;
    type?: string;
    state?: string;
    categoryId?: number;
    functionalAreaId?: number;
    clientId?: number;
    operationId?: number;
    permissionId?: number;
    includeDeleted?: boolean;
    includePermissions?: boolean;
    includeStatistics?: boolean;
    includeChangeLog?: boolean;
    offset?: number;
    limit?: number;
  }): Promise<{ roles: any[]; total: number }> {
    const whereClause: Prisma.accessRoleWhereInput = {};

    if (options.accessType) whereClause.type = options.accessType;
    if (options.state) whereClause.state = options.state;
    if (options.categoryId) whereClause.categoryId = options.categoryId;
    if (options.functionalAreaId)
      whereClause.functionalAreaId = options.functionalAreaId;

    if (options.clientId || options.operationId) {
      whereClause.accessRoleAlignments = {
        some: {
          ...(options.clientId && { clientId: options.clientId }),
          status: 'ACTIVE',
        },
      };
    }

    if (options.permissionId) {
      whereClause.accessPermissionRoles = {
        some: {
          permissionId: options.permissionId,
        },
      };
    }

    const offset = Number(options.offset) || 0;
    const limit = Number(options.limit) || 10;

    const include = this.buildInclude(options);

    const [roles, total] = await Promise.all([
      this.prisma.accessRole.findMany({
        where: whereClause,
        include,
        skip: offset,
        take: limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
      this.prisma.accessRole.count({ where: whereClause }),
    ]);

    return { roles, total };
  }

  /**
   * Get a single role by ID
   */
  async getRoleById(
    roleId: number,
    includePermissions: boolean = false,
  ): Promise<any | null> {
    return this.prisma.accessRole.findFirst({
      where: {
        id: roleId,
      },
      include: this.getFullInclude(includePermissions),
    });
  }

  /**
   * Check if role name exists
   */
  async isRoleNameExists(name: string, excludeId?: number): Promise<boolean> {
    const where: Prisma.accessRoleWhereInput = {
      name,
    };

    if (excludeId) {
      where.id = { not: excludeId };
    }

    const count = await this.prisma.accessRole.count({ where });
    return count > 0;
  }

  /**
   * Delete a role (soft delete)
   */
  async deleteRole(roleId: number, deletedBy: number): Promise<void> {
    await this.prisma.accessRole.update({
      where: { id: roleId },
      data: {
      },
    });
  }

  /**
   * Update role permissions
   */
  async updateRolePermissions(
    roleId: number,
    operations: {
      add?: number[];
      remove?: number[];
      set?: number[];
    },
    createdBy: number,
    updatedBy: number,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (operations.set !== undefined) {
        // Replace all permissions
        await tx.accessPermissionRole.deleteMany({
          where: { roleId },
        });

        if (operations.set.length > 0) {
          await tx.accessPermissionRole.createMany({
            data: operations.set.map((permissionId) => ({
              roleId,
              permissionId,
              createdBy,
              updatedBy,
            })),
          });
        }
      } else {
        // Add permissions
        if (operations.add && operations.add.length > 0) {
          // Note: skipDuplicates not supported in SQL Server, use try-catch
          try {
            await tx.accessPermissionRole.createMany({
              data: operations.add.map((permissionId) => ({
                roleId,
                permissionId,
                createdBy,
                updatedBy,
              })),
            });
          } catch (error) {
            // Ignore duplicate errors
          }
        }

        // Remove permissions
        if (operations.remove && operations.remove.length > 0) {
          await tx.accessPermissionRole.deleteMany({
            where: {
              roleId,
              permissionId: { in: operations.remove },
            },
          });
        }
      }
    });
  }

  /**
   * Update role permission groups
   */
  async updateRolePermissionGroups(
    roleId: number,
    operations: {
      add?: number[];
      remove?: number[];
      set?: number[];
    },
    createdBy: number,
    updatedBy: number,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (operations.set !== undefined) {
        // Replace all permission groups
        await tx.accessRolePermissionGroup.deleteMany({
          where: { roleId },
        });

        if (operations.set.length > 0) {
          await tx.accessRolePermissionGroup.createMany({
            data: operations.set.map((groupId) => ({
              roleId,
              permissionGroupId: groupId,
              createdBy,
              updatedBy,
            })),
          });
        }
      } else {
        // Add permission groups
        if (operations.add && operations.add.length > 0) {
          try {
            await tx.accessRolePermissionGroup.createMany({
              data: operations.add.map((groupId) => ({
                roleId,
                permissionGroupId: groupId,
                createdBy,
              updatedBy,
              })),
            });
          } catch (error) {
            // Ignore duplicate errors
          }
        }

        // Remove permission groups
        if (operations.remove && operations.remove.length > 0) {
          await tx.accessRolePermissionGroup.deleteMany({
            where: {
              roleId,
              permissionGroupId: { in: operations.remove },
            },
          });
        }
      }
    });
  }

  /**
   * Update role alignments
   */
  async updateRoleAlignments(
    roleId: number,
    operations: {
      add?: Array<{
        clientId: number;
        startDateTime?: string;
        endDateTime?: string;
        operationType?: string;
        operationStatus?: string;
      }>;
      remove?: number[];
      set?: Array<{
        clientId: number;
        startDateTime?: string;
        endDateTime?: string;
        operationType?: string;
        operationStatus?: string;
      }>;
    },
    createdBy: number,
    updatedBy: number,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (operations.set !== undefined) {
        // Replace all alignments
        await tx.accessRoleAlignment.deleteMany({
          where: { roleId },
        });

        if (operations.set.length > 0) {
          await tx.accessRoleAlignment.createMany({
            data: operations.set.map((alignment) => ({
              roleId,
              clientId: alignment.clientId,
              startDateTime: alignment.startDateTime
                ? new Date(alignment.startDateTime)
                : undefined,
              endDateTime: alignment.endDateTime
                ? new Date(alignment.endDateTime)
                : undefined,
              type: alignment.operationType || 'CLIENT',
              status: alignment.operationStatus || 'ACTIVE',
              createdBy,
              updatedBy,
            })),
          });
        }
      } else {
        // Add alignments
        if (operations.add && operations.add.length > 0) {
          await tx.accessRoleAlignment.createMany({
            data: operations.add.map((alignment) => ({
              roleId,
              clientId: alignment.clientId,
              startDateTime: alignment.startDateTime
                ? new Date(alignment.startDateTime)
                : undefined,
              endDateTime: alignment.endDateTime
                ? new Date(alignment.endDateTime)
                : undefined,
              type: alignment.operationType || 'CLIENT',
              status: alignment.operationStatus || 'ACTIVE',
              createdBy,
              updatedBy,
            })),
          });
        }

        // Remove alignments
        if (operations.remove && operations.remove.length > 0) {
          await tx.accessRoleAlignment.deleteMany({
            where: {
              roleId,
              clientId: { in: operations.remove },
            },
          });
        }
      }
    });
  }

  /**
   * Get users by role ID
   */
  async getUsersByRoleId(
    roleId: number,
    options: {
      offset?: number;
      limit?: number;
    },
  ): Promise<{ users: any[]; total: number }> {
    const offset = Number(options.offset) || 0;
    const limit = Number(options.limit) || 10;

    const profileAccessRoles = await this.prisma.profileAccessRole.findMany({
      where: {
        roleId,
      },
      include: {
        profile: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Get profiles with emails
    const profileIds = profileAccessRoles.map((pr) => pr.profile.id);
    const profilesWithEmails = await this.prisma.profile.findMany({
      where: {
        id: { in: profileIds },
      },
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
    });

    const emailMap = new Map(
      profilesWithEmails.map((p) => [p.id, p.email[0]?.emailAddress || '']),
    );

    // Paginate
    const paginatedRoles = profileAccessRoles.slice(offset, offset + limit);
    const total = profileAccessRoles.length;

    const users = paginatedRoles.map((pr) => ({
      id: pr.profile.id,
      email: emailMap.get(pr.profile.id) || '',
      firstName: pr.profile.firstName,
      lastName: pr.profile.lastName,
    }));
    return { users, total };
  }

  /**
   * Build include object based on options
   */
  private buildInclude(options: {
    includePermissions?: boolean;
    includeStatistics?: boolean;
    includeChangeLog?: boolean;
  }): any {
    const include: any = {
      accessRoleTags: true,
      accessRoleNotifications: true,
      accessRoleLinks: true,
      category: true,
      functionalArea: true,
      accessRoleAlignments: {
        include: {
          client: true,
        },
      },
      _count: {
        select: {
          accessPermissionRoles: true,
          accessRolePermissionGroups: true,
          profileAccessRoles: true,
        },
      },
    };

    if (options.includePermissions) {
      include.accessPermissionRoles = {
        include: {
          permission: true,
        },
      };
      include.accessRolePermissionGroups = {
        include: {
          permissionGroup: true,
        },
      };
    }

    if (options.includeChangeLog) {
      include.createdByProfile = {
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
      };
      include.updatedByProfile = {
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
      };
    }

    if (options.includeStatistics) {
      include.accessPermissionRoles = {
        include: {
          permission: {
            include: {
              accessPermissionFeatures: {
                include: {
                  feature: {
                    select: {
                      id: true,
                      featureGroupId: true,
                    },
                  },
                  actions: {
                    select: {
                      actionId: true,
                    },
                  },
                },
              },
            },
          },
        },
      };
      include.accessRolePermissionGroups = {
        include: {
          permissionGroup: true,
        },
      };
    }

    return include;
  }

  /**
   * Get full include for single role
   */
  private getFullInclude(includePermissions: boolean = true): any {
    return this.buildInclude({
      includePermissions,
      includeStatistics: true,
      includeChangeLog: true,
    });
  }
}
