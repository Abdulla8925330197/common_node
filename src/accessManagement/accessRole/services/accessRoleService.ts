import { injectable, inject } from 'inversify';
import { Prisma } from '@prisma/client';
import * as jsonpatch from 'fast-json-patch';
import { HttpStatusCode } from 'axios';
import TYPES from '../../../dependencyManager/types';
import { AccessRoleRepository } from '../repositories/accessRoleRepository';
import { AccessPermissionRepository } from '../../accessPermission/repositories/accessPermissionRepository';
import { RoleAlignmentSyncService } from '../services/roleAlignmentSyncService';
import { JsonPatchHelper } from '../../utils/jsonPatchHelper';
import {
  CreateAccessRoleDto,
  UpdateAccessRoleDto,
  ListAccessRolesQueryDto,
  AccessRoleDto,
  AccessRoleListResponseDto,
  UserWithRolesDto,
  CreateUserWithRolesDto,
  UsersListResponseDto,
  AccessType,
  RoleType,
  RoleState,
  CriteriaType,
  SimplePermission,
  PermissionGroup,
  Category,
  FunctionalArea,
  Alignment,
  Statistics,
  ChangeLog,
} from '../dto/accessRole.dto';
import { CustomError } from '../../../error/customError';
import { ValidationHelper } from '../../utils/validationHelper';
import { NotFoundError } from '../../../error/notFoundError';
import logger from '../../../libs/logger';

@injectable()
export class AccessRoleService {
  constructor(
    @inject(TYPES.AccessRoleRepository)
    private roleRepository: AccessRoleRepository,
    @inject(TYPES.AccessPermissionRepository)
    private permissionRepository: AccessPermissionRepository,
    @inject(TYPES.RoleAlignmentSyncService)
    private roleAlignmentSyncService: RoleAlignmentSyncService,
  ) {}

  /**
   * Create a new role
   */
  async createRole(data: CreateAccessRoleDto): Promise<AccessRoleDto> {
    // Validate role name format
    if (!data.name.match(/^[A-Za-z0-9\s_-]+$/)) {
      throw new CustomError(
        'Role name can only contain letters, numbers, spaces, hyphens, and underscores',
        HttpStatusCode.BadRequest,
      );
    }

    // Check if role name already exists
    if (await this.roleRepository.isRoleNameExists(data.name)) {
      throw new CustomError(
        `Role with name '${data.name}' already exists`,
        HttpStatusCode.BadRequest,
      );
    }

    // Validate category exists if provided
    if (data.category) {
      const category =
        await this.roleRepository.prisma.accessRoleCategory.findFirst({
          where: { id: data.category.id },
        });
      if (!category) {
        throw new CustomError(
          `Category with ID ${data.category.id} not found`,
          HttpStatusCode.BadRequest,
        );
      }
    }

    // Validate functional area exists
    const functionalArea =
      await this.roleRepository.prisma.functionalArea.findFirst({
        where: { id: data.functionalArea.id },
      });
    if (!functionalArea) {
      throw new CustomError(
        `Functional area with ID ${data.functionalArea.id} not found`,
        HttpStatusCode.BadRequest,
      );
    }

    // Validate permissions exist and are active
    if (data.permissions && data.permissions.length > 0) {
      const permissionIds = data.permissions.map((p) => p.id);
      const permissions =
        await this.permissionRepository.prisma.accessPermission.findMany({
          where: {
            id: { in: permissionIds },
            state: 'ACTIVE'
          },
        });

      const foundPermissionIds = permissions.map((p) => p.id);
      const missingPermissionIds = permissionIds.filter(
        (id) => !foundPermissionIds.includes(id),
      );

      if (missingPermissionIds.length > 0) {
        throw new CustomError(
          `The following permission IDs are invalid or inactive: ${missingPermissionIds.join(', ')}`,
          HttpStatusCode.BadRequest,
        );
      }

      // Check for conflicting permissions
      const permissionDetails =
        await this.permissionRepository.prisma.accessPermission.findMany({
          where: { id: { in: permissionIds } },
          include: {
            accessPermissionFeatures: {
              include: {
                feature: true,
                actions: {
                  include: {
                    action: true,
                  },
                },
              },
            },
          },
        });

      // Group actions by feature to check for conflicts
      const featureActionMap = new Map<number, Set<number>>();

      for (const permission of permissionDetails) {
        for (const pf of permission.accessPermissionFeatures) {
          if (!featureActionMap.has(pf.featureId)) {
            featureActionMap.set(pf.featureId, new Set());
          }
          const actionSet = featureActionMap.get(pf.featureId)!;
          for (const pa of pf.actions) {
            if (actionSet.has(pa.actionId)) {
              throw new CustomError(
                `Conflicting permissions: Multiple permissions grant the same action '${pa.action.name}' for feature '${pf.feature.name}'`,
                HttpStatusCode.BadRequest,
              );
            }
            actionSet.add(pa.actionId);
          }
        }
      }
    }

    // Validate dates if provided
    if (data.startDate && data.endDate) {
      ValidationHelper.validateDateRange(
        new Date(data.startDate),
        new Date(data.endDate),
      );
    }

    // Validate permission groups exist if provided
    if (data.permission_groups && data.permission_groups.length > 0) {
      const groupIds = data.permission_groups.map((g) => g.id);
      const groups = await this.roleRepository.prisma.permissionGroup.findMany({
        where: {
          id: { in: groupIds },
        },
      });

      const foundGroupIds = groups.map((g) => g.id);
      const missingGroupIds = groupIds.filter(
        (id) => !foundGroupIds.includes(id),
      );

      if (missingGroupIds.length > 0) {
        throw new CustomError(
          `The following permission group IDs are invalid: ${missingGroupIds.join(', ')}`,
          HttpStatusCode.BadRequest,
        );
      }
    }

    const createData: Prisma.accessRoleCreateInput = {
      name: data.name,
      description: data.description || '',
      type: data.type,
      state: 'ACTIVE', // Always ACTIVE on creation
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      category: data.category
        ? { connect: { id: data.category.id } }
        : undefined,
      functionalArea: { connect: { id: data.functionalArea.id } },
      retentionPolicy: data.retentionPolicy
        ? JSON.stringify({ policy: data.retentionPolicy })
        : undefined,
      createdByProfile: { connect: { id: data.createdBy } },
      updatedByProfile: { connect: { id: data.updatedBy } },
      accessPermissionRoles: data.permissions
        ? {
            create: data.permissions.map((permission) => ({
              permission: { connect: { id: permission.id } },
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessRolePermissionGroups: data.permission_groups
        ? {
            create: data.permission_groups.map((group) => ({
              permissionGroup: { connect: { id: group.id } },
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessRoleAlignments: data.alignments
        ? {
            create: data.alignments.map((alignment) => ({
              client: { connect: { id: alignment.client.id } },
              type: alignment.type || 'CLIENT',
              status: 'SYNCING',
              createdBy: data.createdBy,
              updatedBy: data.updatedBy, // Start with SYNCING status
            })),
          }
        : undefined,
    };

    const role = await this.roleRepository.createRole(createData);

    // Trigger role sync to client systems
    await this.triggerRoleSync(role.id);

    return this.mapToDto(role);
  }

  /**
   * Update a role
   */
  async updateRole(
    roleId: number,
    data: UpdateAccessRoleDto,
  ): Promise<AccessRoleDto> {
    const existing = await this.roleRepository.getRoleById(roleId);

    if (!existing) {
      throw new NotFoundError('Role not found');
    }

    // Check if role name already exists
    if (data.name && data.name !== existing.name) {
      if (await this.roleRepository.isRoleNameExists(data.name, roleId)) {
        throw new CustomError(
          'Role name already exists',
          HttpStatusCode.BadRequest,
        );
      }
    }

    // PREDEFINED roles have limited update capabilities
    if (
      existing.type === 'EXTERNAL' &&
      data.accessType &&
      data.accessType !== existing.type
    ) {
      throw new CustomError(
        'Cannot change the type of an EXTERNAL role',
        HttpStatusCode.Forbidden,
      );
    }

    // Validate state transition if changing state
    if (data.state && data.state !== existing.state) {
      ValidationHelper.validateStateTransition(
        existing.state,
        data.state,
        'Role',
      );
    }

    // Validate dates if provided
    if (data.startDate && data.endDate) {
      ValidationHelper.validateDateRange(
        new Date(data.startDate),
        new Date(data.endDate),
      );
    }

    const updateData: Prisma.accessRoleUpdateInput = {
      name: data.name,
      description: data.description,
      type: data.accessType,
      state: data.state,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
      category:
        data.categoryId !== undefined
          ? data.categoryId
            ? { connect: { id: data.categoryId } }
            : { disconnect: true }
          : undefined,
      functionalArea:
        data.functionalAreaId !== undefined
          ? { connect: { id: data.functionalAreaId } }
          : undefined,
      retentionPolicy: data.retentionPolicy
        ? JSON.stringify(data.retentionPolicy)
        : undefined,
      updatedByProfile: { connect: { id: data.updatedBy } },
    };

    // Handle tags update
    if (data.tags !== undefined) {
      await this.roleRepository.prisma.accessRoleTag.deleteMany({
        where: { roleId },
      });

      if (data.tags.length > 0) {
        updateData.accessRoleTags = {
          create: data.tags.map((tag) => ({
            key: tag.key,
            value: tag.value,
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Handle notifications update
    if (data.notifications !== undefined) {
      await this.roleRepository.prisma.accessRoleNotification.deleteMany({
        where: { roleId },
      });

      if (data.notifications.length > 0) {
        updateData.accessRoleNotifications = {
          create: data.notifications.map((notification) => ({
            type: notification.type,
            email: notification.email || '',
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Handle links update
    if (data.links !== undefined) {
      await this.roleRepository.prisma.accessRoleLink.deleteMany({
        where: { roleId },
      });

      if (data.links.length > 0) {
        updateData.accessRoleLinks = {
          create: data.links.map((link) => ({
            rel: link.rel,
            href: link.href,
            method: link.method,
            contentType: link.contentType,
            authenticate: link.authenticate,
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Update role basic info
    const role = await this.roleRepository.updateRole(roleId, updateData);

    // Handle permissions update
    if (data.permissions !== undefined) {
      await this.roleRepository.updateRolePermissions(roleId, data.permissions, data.updatedBy, data.updatedBy);
    }

    // Handle permission groups update
    if (data.permissionGroups !== undefined) {
      await this.roleRepository.updateRolePermissionGroups(
        roleId,
        data.permissionGroups,
        data.updatedBy,
        data.updatedBy,
      );
    }

    // Handle alignments update
    if (data.alignments !== undefined) {
      await this.roleRepository.updateRoleAlignments(roleId, data.alignments, data.updatedBy, data.updatedBy);
    }

    // Get updated role with all relations
    const updatedRole = await this.roleRepository.getRoleById(roleId, true);

    // Trigger role sync to client systems
    await this.triggerRoleSync(roleId);

    return this.mapToDto(updatedRole);
  }

  /**
   * List roles with filtering and pagination
   */
  async listRoles(
    query: ListAccessRolesQueryDto,
  ): Promise<AccessRoleListResponseDto> {
    const offset = Number(query.offset) || 0;
    const limit = Number(query.limit) || 10;

    const { roles, total } = await this.roleRepository.getRoles({
      accessType: query.accessType,
      type: query.type,
      state: query.state || 'ACTIVE', // Default to ACTIVE when not provided
      categoryId: query.categoryId,
      functionalAreaId: query.functionalAreaId,
      clientId: query.clientId,
      operationId: query.operationId,
      permissionId: query.permissionId,
      includeDeleted: query.includeDeleted,
      includePermissions: query.includePermissions ?? true, // Default to true
      includeStatistics: query.includeStatistics,
      includeChangeLog: query.includeChangeLog,
      offset,
      limit,
    });

    const data = roles.map((r) =>
      this.mapToDto(r, {
        includeStatistics: query.includeStatistics,
        includeChangeLog: query.includeChangeLog,
      }),
    );
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      totalCount: total,
      offset,
      limit,
      totalPages,
    };
  }

  /**
   * Get a single role by ID
   */
  async getRoleById(
    roleId: number,
    includePermissions: boolean = true,
  ): Promise<AccessRoleDto | null> {
    const role = await this.roleRepository.getRoleById(
      roleId,
      includePermissions,
    );
    return role
      ? this.mapToDto(role, { includeStatistics: true, includeChangeLog: true })
      : null;
  }

  /**
   * Patch a role using JSON Patch operations
   */
  async patchRole(
    roleId: number,
    operations: jsonpatch.Operation[],
    updatedBy: number,
  ): Promise<AccessRoleDto> {
    const role = await this.roleRepository.getRoleById(roleId, true);

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    // Sanitize operations
    const sanitizedOperations = JsonPatchHelper.sanitizeOperations(operations);

    // Fix operations that try to treat category as an array
    const fixedOperations = sanitizedOperations.map((op) => {
      if (op.path === '/category/-') {
        // Convert array append to object replacement
        return {
          ...op,
          path: '/category',
          op: 'replace' as const,
          value: 'value' in op ? op.value : undefined,
        };
      }
      return op;
    });

    // Validate operations against restricted paths
    const restrictedPaths = [
      ...JsonPatchHelper.AUDIT_RESTRICTED_PATHS,
      '/type',
      '/accessType',
      '/permissions',
      '/permissionGroups',
      '/alignments',
    ];

    JsonPatchHelper.validateOperations(fixedOperations, restrictedPaths);

    // Convert role to plain object for patching
    const roleObject = this.mapToDto(role);

    // Create a safe patchable object with category support
    const patchTarget = {
      name: roleObject.name,
      description: roleObject.description,
      category: roleObject.category || null,
      state: roleObject.state,
      startDate: roleObject.startDate,
      endDate: roleObject.endDate,
    };

    // Apply patches
    const patchResult = jsonpatch.applyPatch(
      patchTarget,
      fixedOperations,
      true,
    );

    if (!patchResult.newDocument) {
      throw new CustomError(
        'JSON Patch test operation failed',
        HttpStatusCode.BadRequest,
      );
    }

    // Convert patched object back to update DTO
    const updateDto: UpdateAccessRoleDto = {
      name: patchTarget.name,
      description: patchTarget.description,
      categoryId: patchTarget.category?.id,
      state: patchTarget.state,
      startDate: patchTarget.startDate || undefined,
      endDate: patchTarget.endDate || undefined,
      updatedBy,
    };

    // Update the role
    return this.updateRole(roleId, updateDto);
  }

  /**
   * Get users by role ID
   */
  async getUsersByRole(
    roleId: number,
    options: { offset?: number; limit?: number },
  ): Promise<UsersListResponseDto> {
    const role = await this.roleRepository.getRoleById(roleId);

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    const { users, total } = await this.roleRepository.getUsersByRoleId(
      roleId,
      options,
    );

    const data: UserWithRolesDto[] = users.map((user) => ({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: [
        {
          id: role.id,
          name: role.name,
          type: role.type as RoleType,
          accessType: role.type as AccessType,
        },
      ],
    }));

    const offset = Number(options.offset) || 0;
    const limit = Number(options.limit) || 10;
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      totalCount: total,
      offset,
      limit,
      totalPages,
    };
  }

  /**
   * Delete a role (soft delete)
   */
  async deleteRole(roleId: number, deletedBy: number): Promise<void> {
    const role = await this.roleRepository.getRoleById(roleId);

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    // External roles may have special deletion rules
    if (role.type === 'EXTERNAL') {
      // Check if there are active alignments
      const activeAlignments =
        await this.roleRepository.prisma.accessRoleAlignment.count({
          where: {
            roleId,
            status: 'ACTIVE',
          },
        });

      if (activeAlignments > 0) {
        throw new CustomError(
          'Cannot delete role with active alignments',
          HttpStatusCode.BadRequest,
        );
      }
    }

    await this.roleRepository.deleteRole(roleId, deletedBy);
  }

  /**
   * Map entity to DTO
   */
  private mapToDto(
    role: any,
    options?: { includeStatistics?: boolean; includeChangeLog?: boolean },
  ): AccessRoleDto {
    // Get profile info for changeLog
    const createdByProfile = role.createdByProfile || {};
    const updatedByProfile = role.updatedByProfile || {};
    const deletedByProfile = role.deletedByProfile || {};

    const dto: AccessRoleDto = {
      id: role.id,
      name: role.name,
      description: role.description,
      type: role.type === 'EXTERNAL' ? 'SYSTEM' : 'CUSTOM',
      accessType: role.type as AccessType,
      state: role.state as RoleState,
      startDate: role.startDate ? role.startDate.toISOString() : null,
      endDate: role.endDate ? role.endDate.toISOString() : null,
      category: role.category
        ? {
            id: role.category.id,
            name: role.category.name,
            criterias: {
              hasTier: false,
              hasClassification: false,
              requiresContract: false,
              requires_training: false,
            },
          }
        : undefined,
      functionalArea: role.functionalArea
        ? {
            id: role.functionalArea.id,
            name: role.functionalArea.name,
            description: role.functionalArea.description,
          }
        : undefined,
      alignments:
        role.accessRoleAlignments?.map((a: any) => ({
          id: a.id,
          type: a.type,
          status: a.status,
          startDateTime: a.startDateTime ? a.startDateTime.toISOString() : null,
          endDateTime: a.endDateTime ? a.endDateTime.toISOString() : null,
          client: a.client
            ? {
                id: a.client.id,
                name: a.client.name,
                code: a.client.code || '',
              }
            : null,
        })) || [],
      permissions:
        role.accessPermissionRoles?.map((rp: any) => ({
          id: rp.permission.id,
          name: rp.permission.name,
        })) || [],
      permissionGroups:
        role.accessRolePermissionGroups?.map((rpg: any) => ({
          id: rpg.permissionGroup.id,
          name: rpg.permissionGroup.name,
        })) || [],
      retentionPolicy: role.retentionPolicy
        ? {
            duration: 7,
            unit: 'YEARS' as const,
            archiveAfterExpiry: false,
          }
        : undefined,
      statistics: options?.includeStatistics
        ? this.calculateStatistics(role)
        : {
            totalFeatureGroups: 0,
            totalFeatures: 0,
            totalActions: 0,
            totalUsers: role._count?.profileAccessRoles || 0,
          },
      tags:
        role.accessRoleTags?.map((t: any) => ({
          key: t.key,
          value: t.value,
        })) || [],
      notifications:
        role.accessRoleNotifications?.map((n: any) => ({
          type: n.type,
          emails: n.email ? [n.email] : [],
        })) || [],
      links:
        role.accessRoleLinks?.map((l: any) => ({
          rel: l.rel,
          href: l.href,
          method: l.method,
          contentType: l.contentType,
          authenticate: l.authenticate,
        })) || [],
      changeLog: options?.includeChangeLog
        ? {
            createdBy: createdByProfile.email?.[0]?.emailAddress || null,
            createdByFullName:
              createdByProfile.firstName && createdByProfile.lastName
                ? `${createdByProfile.firstName} ${createdByProfile.lastName}`
                : null,
            createdByEmail: createdByProfile.email?.[0]?.emailAddress || null,
            createdDateTime: role.createdAt?.toISOString() || null,
            updatedBy: updatedByProfile.email?.[0]?.emailAddress || null,
            updatedByFullName:
              updatedByProfile.firstName && updatedByProfile.lastName
                ? `${updatedByProfile.firstName} ${updatedByProfile.lastName}`
                : null,
            updatedByEmail: updatedByProfile.email?.[0]?.emailAddress || null,
            updatedDateTime: role.updatedAt?.toISOString() || null,
            deletedBy: deletedByProfile.email?.[0]?.emailAddress || null,
            deletedByFullName:
              deletedByProfile.firstName && deletedByProfile.lastName
                ? `${deletedByProfile.firstName} ${deletedByProfile.lastName}`
                : null,
            deletedByEmail: deletedByProfile.email?.[0]?.emailAddress || null,
            deletedDateTime: role.deletedAt?.toISOString() || null,
            version: role.version || 1.0,
          }
        : {
            createdBy: createdByProfile.email?.[0]?.emailAddress || null,
            createdByFullName: null,
            createdByEmail: createdByProfile.email?.[0]?.emailAddress || null,
            createdDateTime: role.createdAt?.toISOString() || null,
            updatedBy: updatedByProfile.email?.[0]?.emailAddress || null,
            updatedByFullName: null,
            updatedByEmail: updatedByProfile.email?.[0]?.emailAddress || null,
            updatedDateTime: role.updatedAt?.toISOString() || null,
            deletedBy: null,
            deletedByFullName: null,
            deletedByEmail: null,
            deletedDateTime: null,
            version: 1.0,
          },
    };

    return dto;
  }

  /**
   * Get role permissions formatted for sync
   */
  private async getRolePermissionsForSync(roleId: number): Promise<any[]> {
    // Get role with basic permission information
    const role = await this.roleRepository.getRoleById(roleId, true);

    if (!role) {
      return [];
    }

    const permissionsMap = new Map<number, any>();

    // Process direct permissions
    if (role.accessPermissionRoles) {
      for (const rp of role.accessPermissionRoles) {
        const { permission } = rp;
        if (!permissionsMap.has(permission.id)) {
          // Get permission details with features and actions
          const permissionDetails =
            await this.permissionRepository.prisma.accessPermission.findUnique({
              where: { id: permission.id },
              include: {
                accessPermissionFeatures: {
                  include: {
                    feature: true,
                    actions: {
                      include: {
                        action: true,
                      },
                    },
                  },
                },
              },
            });

          if (permissionDetails) {
            permissionsMap.set(permission.id, {
              id: permission.id,
              name: permission.name,
              description: permissionDetails.description || '',
              type: permissionDetails.type,
              state: permissionDetails.state,
              startDateTime: permissionDetails.startDateTime,
              endDateTime: permissionDetails.endDateTime,
              features: permissionDetails.accessPermissionFeatures.map(
                (pf) => ({
                  id: pf.feature.id,
                  name: pf.feature.name,
                  urn: pf.feature.urn,
                  actions: pf.actions.map((a) => ({
                    id: a.action.id,
                    name: a.action.name,
                    urn: a.action.urn,
                  })),
                }),
              ),
            });
          }
        }
      }
    }

    // Process permissions from groups
    if (role.accessRolePermissionGroups) {
      for (const rpg of role.accessRolePermissionGroups) {
        const permissionGroup =
          await this.roleRepository.prisma.permissionGroup.findUnique({
            where: { id: rpg.permissionGroup.id },
            include: {
              permissionGroupPermission: {
                include: {
                  permission: true,
                },
              },
            },
          });

        if (permissionGroup?.permissionGroupPermission) {
          for (const pgp of permissionGroup.permissionGroupPermission) {
            const { permission } = pgp;
            if (!permissionsMap.has(permission.id)) {
              // Get permission details with features and actions
              const permissionDetails =
                await this.permissionRepository.prisma.accessPermission.findUnique(
                  {
                    where: { id: permission.id },
                    include: {
                      accessPermissionFeatures: {
                        include: {
                          feature: true,
                          actions: {
                            include: {
                              action: true,
                            },
                          },
                        },
                      },
                    },
                  },
                );

              if (permissionDetails) {
                permissionsMap.set(permission.id, {
                  id: permission.id,
                  name: permission.name,
                  description: permissionDetails.description || '',
                  type: permissionDetails.type,
                  state: permissionDetails.state,
                  startDateTime: permissionDetails.startDateTime,
                  endDateTime: permissionDetails.endDateTime,
                  features: permissionDetails.accessPermissionFeatures.map(
                    (pf) => ({
                      id: pf.feature.id,
                      name: pf.feature.name,
                      urn: pf.feature.urn,
                      actions: pf.actions.map((a) => ({
                        id: a.action.id,
                        name: a.action.name,
                        urn: a.action.urn,
                      })),
                    }),
                  ),
                });
              }
            }
          }
        }
      }
    }

    return Array.from(permissionsMap.values());
  }

  /**
   * Trigger role sync to client systems
   */
  private async triggerRoleSync(roleId: number): Promise<void> {
    // Get role with alignments
    const roleWithRelations = await this.roleRepository.getRoleById(
      roleId,
      true,
    );

    if (!roleWithRelations) {
      return;
    }

    // Sync role to aligned clients if any
    if (
      roleWithRelations?.accessRoleAlignments &&
      roleWithRelations.accessRoleAlignments.length > 0
    ) {
      const syncData = {
        roleId: roleWithRelations.id,
        roleName: roleWithRelations.name,
        roleDescription: roleWithRelations.description || '',
        roleType: roleWithRelations.type,
        roleState: roleWithRelations.state,
        roleStartDate: roleWithRelations.startDate,
        roleEndDate: roleWithRelations.endDate,
        roleFunctionalAreaId: roleWithRelations.functionalAreaId,
        roleCategoryId: roleWithRelations.categoryId,
        roleRetentionPolicy: roleWithRelations.retentionPolicy,
        permissions: await this.getRolePermissionsForSync(roleWithRelations.id),
        alignments: roleWithRelations.accessRoleAlignments
          .filter((a) => a.client && a.client.clientEndPointURL)
          .map((a) => ({
            id: a.id,
            clientId: a.client!.id,
            clientEndpointUrl: a.client!.clientEndPointURL!,
          })),
      };

      // Trigger async sync without waiting
      if (syncData.alignments.length > 0) {
        console.log(
          `[ROLE_SYNC] Triggering async sync for role ${roleWithRelations.id} with ${syncData.alignments.length} alignments`,
        );
        this.roleAlignmentSyncService
          .syncRoleToClients(syncData)
          .catch((error) => {
            // Log error but don't fail the main request
            console.error(
              `[ROLE_SYNC] Failed to initiate role sync for role ${roleWithRelations.id}:`,
              error,
            );
          });
      } else {
        console.log(
          `[ROLE_SYNC] No alignments found for role ${roleWithRelations.id}, skipping sync`,
        );
      }
    }
  }

  /**
   * Calculate statistics for a role
   */
  private calculateStatistics(role: any): any {
    // Count unique features and actions from permissions
    const featureGroups = new Set<number>();
    const features = new Set<number>();
    const actions = new Set<number>();

    // Count from direct permissions
    if (role.accessPermissionRoles) {
      for (const pr of role.accessPermissionRoles) {
        if (pr.permission.accessPermissionFeatures) {
          for (const pf of pr.permission.accessPermissionFeatures) {
            if (pf.feature) {
              features.add(pf.feature.id);
              if (pf.feature.featureGroupId) {
                featureGroups.add(pf.feature.featureGroupId);
              }
              if (pf.actions) {
                for (const action of pf.actions) {
                  actions.add(action.actionId);
                }
              }
            }
          }
        }
      }
    }

    // Count from permission groups
    if (role.accessRolePermissionGroups) {
      for (const rpg of role.accessRolePermissionGroups) {
        if (rpg.permissionGroup?.accessPermissionGroupPermissions) {
          for (const pgp of rpg.permissionGroup
            .accessPermissionGroupPermissions) {
            if (pgp.permission?.accessPermissionFeatures) {
              for (const pf of pgp.permission.accessPermissionFeatures) {
                if (pf.feature) {
                  features.add(pf.feature.id);
                  if (pf.feature.featureGroupId) {
                    featureGroups.add(pf.feature.featureGroupId);
                  }
                  if (pf.actions) {
                    for (const action of pf.actions) {
                      actions.add(action.actionId);
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    return {
      totalFeatureGroups: featureGroups.size,
      totalFeatures: features.size,
      totalActions: actions.size,
      totalUsers: role._count?.profileAccessRoles || 0,
    };
  }
}
