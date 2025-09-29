import { injectable, inject } from 'inversify';
import { Prisma } from '@prisma/client';
import * as jsonpatch from 'fast-json-patch';
import { AccessPermissionRepository } from '../repositories/accessPermissionRepository';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
  ListPermissionsQueryDto,
  PermissionDto,
  PermissionListResponseDto,
} from '../dto/permission.dto';
import TYPES from '../../../dependencyManager/types';
import { ValidationHelper } from '../../utils/validationHelper';
import { CustomError } from '../../../error/customError';
import { HttpStatusCode } from 'axios';
import { NotFoundError } from '../../../error/notFoundError';
import { JsonPatchHelper } from '../../utils/jsonPatchHelper';

@injectable()
export class PermissionService {
  constructor(
    @inject(TYPES.AccessPermissionRepository)
    private permissionRepository: AccessPermissionRepository,
  ) { }

  /**
   * Create a new permission
   */
  async createPermission(data: CreatePermissionDto): Promise<PermissionDto> {
    // Validate dates
    if (data.startDateTime && data.endDateTime) {
      const startDate: Date = new Date(data.startDateTime);
      const endDate: Date = new Date(data.endDateTime);
      ValidationHelper.validateDateRange(startDate, endDate);
    }

    // Validate tags
    if (data.tags) {
      ValidationHelper.validateTags(data.tags);
    }

    // Validate notifications
    if (data.notifications) {
      ValidationHelper.validateNotifications(data.notifications);
    }

    // Validate links
    if (data.links) {
      ValidationHelper.validateLinks(data.links);
    }

    // Validate permission name uniqueness
    const existingPermission = await this.permissionRepository.prisma.accessPermission.findFirst({
      where: {
        name: data.name,
      },
    });

    if (existingPermission) {
      throw new CustomError(
        `Permission with name '${data.name}' already exists`,
        HttpStatusCode.BadRequest
      );
    }

    // Validate roles exist and are active
    if (data.roleIds && data.roleIds.length > 0) {
      const roles = await this.permissionRepository.prisma.accessRole.findMany({
        where: {
          id: { in: data.roleIds },
          state: 'ACTIVE',
        },
      });

      const foundRoleIds: number[] = roles.map(r => r.id);
      const missingRoleIds: number[] = data.roleIds.filter(id => !foundRoleIds.includes(id));

      if (missingRoleIds.length > 0) {
        throw new CustomError(
          `The following role IDs are invalid or inactive: ${missingRoleIds.join(', ')}`,
          HttpStatusCode.BadRequest
        );
      }
    }

    // Validate permission groups exist
    if (data.permissionGroupIds && data.permissionGroupIds.length > 0) {
      const groups = await this.permissionRepository.prisma.permissionGroup.findMany({
        where: {
          id: { in: data.permissionGroupIds },
        },
      });

      const foundGroupIds: number[] = groups.map(g => g.id);
      const missingGroupIds: number[] = data.permissionGroupIds.filter(id => !foundGroupIds.includes(id));

      if (missingGroupIds.length > 0) {
        throw new CustomError(
          `The following permission group IDs are invalid or inactive: ${missingGroupIds.join(', ')}`,
          HttpStatusCode.BadRequest
        );
      }
    }

    // Validate features and actions
    const featureValidationErrors: string[] = [];

    for (const feature of data.features) {
      // Check if feature exists and is active
      const featureEntity = await this.permissionRepository.prisma.accessFeature.findFirst({
        where: {
          id: feature.featureId,
          state: 'ACTIVE',
        },
        include: {
          featureGroup: {
            include: {
              module: true,
            },
          },
        },
      });

      if (!featureEntity) {
        featureValidationErrors.push(`Feature ID ${feature.featureId} does not exist or is not active`);
        continue;
      }

      // Get all actions for this feature
      const featureActions = await this.permissionRepository.prisma.accessAction.findMany({
        where: {
          featureId: feature.featureId,
        },
      });

      const availableActionIds: number[] = featureActions.map(a => a.id);
      const invalidActionIds: number[] = feature.actionIds.filter(id => !availableActionIds.includes(id));

      if (invalidActionIds.length > 0) {
        featureValidationErrors.push(
          `Feature '${featureEntity.name}' (ID: ${feature.featureId}) does not have the following actions: ${invalidActionIds.join(', ')}. ` +
          `Available actions are: ${featureActions.map(a => `${a.name} (ID: ${a.id})`).join(', ')}`
        );
      }

      // Skip required action check as the field doesn't exist
      if (false) {
        featureValidationErrors.push(
          `Feature requires the following actions`
        );
      }
    }

    if (featureValidationErrors.length > 0) {
      throw new CustomError(
        `Validation errors:\n${featureValidationErrors.join('\n')}`,
        HttpStatusCode.BadRequest
      );
    }

    const createData: Prisma.accessPermissionCreateInput = {
      name: data.name,
      description: data.description,
      state: data.state || 'ACTIVE',
      type: data.type || 'CUSTOM',
      startDateTime: data.startDateTime ? new Date(data.startDateTime) : undefined,
      endDateTime: data.endDateTime ? new Date(data.endDateTime) : undefined,
      createdByProfile: { connect: { id: data.createdBy } },
      updatedByProfile: { connect: { id: data.updatedBy } },
      accessPermissionRoles: data.roleIds
        ? {
          create: data.roleIds.map((roleId) => ({
            role: { connect: { id: roleId } },
            createdBy: data.createdBy,
            updatedBy: data.updatedBy,
          })),
        }
        : undefined,
      accessPermissionGroups: data.permissionGroupIds
        ? {
          create: data.permissionGroupIds.map((groupId) => ({
            permissionGroup: { connect: { id: groupId } },
            createdBy: data.createdBy,
            updatedBy: data.updatedBy,
          })),
        }
        : undefined,
      accessPermissionFeatures: {
        create: data.features.map((feature) => ({
          feature: { connect: { id: feature.featureId } },
          createdBy: data.createdBy,
          updatedBy: data.updatedBy,
          actions: {
            create: feature.actionIds.map((actionId) => ({
              action: { connect: { id: actionId } },
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          },
        })),
      },
      accessPermissionTags: data.tags
        ? {
          create: data.tags.map((tag) => ({
            key: tag.key,
            value: tag.value,
            createdBy: data.createdBy,
            updatedBy: data.updatedBy,
          })),
        }
        : undefined,
      accessPermissionNotifications: data.notifications
        ? {
          create: data.notifications.map((notification) => ({
            type: notification.type,
            email: notification.email,
            createdBy: data.createdBy,
            updatedBy: data.updatedBy,
          })),
        }
        : undefined,
      accessPermissionLinks: data.links
        ? {
          create: data.links.map((link) => ({
            rel: link.rel,
            href: link.href,
            method: link.method,
            contentType: link.contentType,
            authenticate: link.authenticate,
            createdBy: data.createdBy,
            updatedBy: data.updatedBy,
          })),
        }
        : undefined,
    };

    const permission = await this.permissionRepository.createPermission(createData);
    return this.mapToDto(permission);
  }

  /**
   * Update a permission
   */
  async updatePermission(
    permissionId: number,
    data: UpdatePermissionDto
  ): Promise<PermissionDto> {
    const existing = await this.permissionRepository.getPermissionById(permissionId);

    if (!existing) {
      throw new NotFoundError('Permission not found');
    }

    // Check if permission is PREDEFINED and prevent certain updates
    if (existing.type === 'PREDEFINED') {
      if (data.name !== undefined || data.features !== undefined) {
        throw new CustomError(
          'Cannot modify name or features of a PREDEFINED permission',
          HttpStatusCode.BadRequest
        );
      }
    }

    // Validate dates
    if (data.startDateTime || data.endDateTime) {
      const startDate = data.startDateTime ? new Date(data.startDateTime) : existing.startDateTime;
      const endDate = data.endDateTime ? new Date(data.endDateTime) : existing.endDateTime;

      if (startDate && endDate && startDate >= endDate) {
        throw new CustomError(
          'Start date must be before end date',
          HttpStatusCode.BadRequest
        );
      }
    }

    // Validate permission name uniqueness if name is being updated
    if (data.name && data.name !== existing.name) {
      const duplicateName = await this.permissionRepository.prisma.accessPermission.findFirst({
        where: {
          name: data.name,
          id: { not: permissionId },
        },
      });

      if (duplicateName) {
        throw new CustomError(
          `Permission with name '${data.name}' already exists`,
          HttpStatusCode.BadRequest
        );
      }
    }

    // Validate roles if provided
    if (data.roleIds !== undefined) {
      if (data.roleIds.length > 0) {
        const roles = await this.permissionRepository.prisma.accessRole.findMany({
          where: {
            id: { in: data.roleIds },
            state: 'ACTIVE',
          },
        });

        const foundRoleIds: number[] = roles.map(r => r.id);
        const missingRoleIds: number[] = data.roleIds.filter(id => !foundRoleIds.includes(id));

        if (missingRoleIds.length > 0) {
          throw new CustomError(
            `The following role IDs are invalid or inactive: ${missingRoleIds.join(', ')}`,
            HttpStatusCode.BadRequest
          );
        }
      }
    }

    // Validate permission groups if provided
    if (data.permissionGroupIds !== undefined) {
      if (data.permissionGroupIds.length > 0) {
        const groups = await this.permissionRepository.prisma.permissionGroup.findMany({
          where: {
            id: { in: data.permissionGroupIds },
          },
        });

        const foundGroupIds: number[] = groups.map(g => g.id);
        const missingGroupIds: number[] = data.permissionGroupIds.filter(id => !foundGroupIds.includes(id));

        if (missingGroupIds.length > 0) {
          throw new CustomError(
            `The following permission group IDs are invalid or inactive: ${missingGroupIds.join(', ')}`,
            HttpStatusCode.BadRequest
          );
        }
      }
    }

    const updateData: Prisma.accessPermissionUpdateInput = {
      name: data.name,
      description: data.description,
      state: data.state,
      startDateTime: data.startDateTime ? new Date(data.startDateTime) : undefined,
      endDateTime: data.endDateTime ? new Date(data.endDateTime) : undefined,
      updatedByProfile: { connect: { id: data.updatedBy } },
    };

    // Handle tags update
    if (data.tags !== undefined) {
      await this.permissionRepository.prisma.accessPermissionTag.deleteMany({
        where: { permissionId },
      });

      if (data.tags.length > 0) {
        updateData.accessPermissionTags = {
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
      await this.permissionRepository.prisma.accessPermissionNotification.deleteMany({
        where: { permissionId },
      });

      if (data.notifications.length > 0) {
        updateData.accessPermissionNotifications = {
          create: data.notifications.map((notification) => ({
            type: notification.type,
            email: notification.email,
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Handle links update
    if (data.links !== undefined) {
      await this.permissionRepository.prisma.accessPermissionLink.deleteMany({
        where: { permissionId },
      });

      if (data.links.length > 0) {
        updateData.accessPermissionLinks = {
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

    // Handle roles update
    if (data.roleIds !== undefined) {
      await this.permissionRepository.prisma.accessPermissionRole.deleteMany({
        where: { permissionId },
      });

      if (data.roleIds.length > 0) {
        updateData.accessPermissionRoles = {
          create: data.roleIds.map((roleId) => ({
            role: { connect: { id: roleId } },
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Handle permission groups update
    if (data.permissionGroupIds !== undefined) {
      await this.permissionRepository.prisma.accessPermissionPermissionGroup.deleteMany({
        where: { permissionId },
      });

      if (data.permissionGroupIds.length > 0) {
        updateData.accessPermissionGroups = {
          create: data.permissionGroupIds.map((groupId) => ({
            permissionGroup: { connect: { id: groupId } },
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Handle features update
    if (data.features !== undefined) {
      // Validate all features and actions
      for (const feature of data.features) {
        for (const actionId of feature.actionIds) {
          const action = await this.permissionRepository.prisma.accessAction.findFirst({
            where: {
              id: actionId,
              featureId: feature.featureId,
            },
          });

          if (!action) {
            throw new CustomError(
              `Action ${actionId} does not belong to feature ${feature.featureId}`,
              HttpStatusCode.BadRequest
            );
          }
        }
      }

      // Delete all existing feature permissions
      await this.permissionRepository.prisma.accessPermissionFeature.deleteMany({
        where: { permissionId },
      });

      if (data.features.length > 0) {
        updateData.accessPermissionFeatures = {
          create: data.features.map((feature) => ({
            feature: { connect: { id: feature.featureId } },
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
            actions: {
              create: feature.actionIds.map((actionId) => ({
                action: { connect: { id: actionId } },
                createdBy: data.updatedBy,
                updatedBy: data.updatedBy,
              })),
            },
          })),
        };
      }
    }

    const permission = await this.permissionRepository.updatePermission(
      permissionId,
      updateData
    );

    return this.mapToDto(permission);
  }

  /**
   * Patch a permission using JSON Patch
   */
  async patchPermission(
    permissionId: number,
    operations: jsonpatch.Operation[],
    updatedBy: number
  ): Promise<PermissionDto> {
    // Get current permission
    const currentPermission = await this.permissionRepository.getPermissionById(
      permissionId
    );

    if (!currentPermission) {
      throw new NotFoundError('Permission not found');
    }

    // Sanitize operations
    const sanitizedOperations: jsonpatch.Operation[] = JsonPatchHelper.sanitizeOperations(operations);

    // Validate operations against restricted paths
    const restrictedPaths: string[] = [
      ...JsonPatchHelper.AUDIT_RESTRICTED_PATHS,
      '/type',
      '/features',
      '/roleIds',
      '/permissionGroupIds',
    ];

    JsonPatchHelper.validateOperations(sanitizedOperations, restrictedPaths);

    // Convert to DTO for patching
    const currentDto: PermissionDto = this.mapToDto(currentPermission);

    // Create a safe patchable object
    const patchTarget = {
      name: currentDto.name,
      description: currentDto.description,
      tags: currentDto.tags,
      notifications: currentDto.notifications,
      links: currentDto.links,
    };

    // Apply patches
    const patchResult = jsonpatch.applyPatch(patchTarget, sanitizedOperations, true);

    if (!patchResult.newDocument) {
      throw new CustomError(
        'JSON Patch test operation failed',
        HttpStatusCode.BadRequest
      );
    }

    // Convert notifications back to the format expected by UpdatePermissionDto
    const notificationsForUpdate = patchTarget.notifications
      ? patchTarget.notifications.flatMap((n: any) =>
        n.emails ? n.emails.map((email: string) => ({ type: n.type, email })) : []
      )
      : undefined;

    // Prepare update data
    const updateData: UpdatePermissionDto = {
      name: patchTarget.name,
      description: patchTarget.description,
      tags: patchTarget.tags,
      notifications: notificationsForUpdate,
      links: patchTarget.links,
      updatedBy,
    };

    // Use existing update method
    return await this.updatePermission(permissionId, updateData);
  }

  /**
   * List permissions with filtering and pagination
   */
  async listPermissions(
    query: ListPermissionsQueryDto
  ): Promise<PermissionListResponseDto> {
    const offset: number = Number(query.offset) || 0;
    const limit: number = Number(query.limit) || 10;

    const { permissions, total } = await this.permissionRepository.getPermissions({
      type: query.type,
      state: query.state,
      roleId: query.roleId,
      permissionGroupId: query.permissionGroupId,
      includeDeleted: query.includeDeleted,
      offset,
      limit,
    });

    const data: PermissionDto[] = permissions.map(p => this.mapToDto(p));
    const totalPages: number = Math.ceil(total / limit);

    return {
      data,
      totalCount: total,
      offset,
      limit,
      totalPages,
    };
  }

  /**
   * Get a single permission by ID
   */
  async getPermissionById(permissionId: number): Promise<PermissionDto | null> {
    const permission = await this.permissionRepository.getPermissionById(
      permissionId
    );

    return permission ? this.mapToDto(permission) : null;
  }

  /**
   * Delete a permission (soft delete)
   */
  async deletePermission(
    permissionId: number,
    deletedBy: number
  ): Promise<void> {
    const permission = await this.permissionRepository.getPermissionById(
      permissionId
    );

    if (!permission) {
      throw new NotFoundError('Permission not found');
    }

    await this.permissionRepository.deletePermission(permissionId, deletedBy);
  }

  /**
   * Map entity to DTO
   */
  public mapToDto(permission: any): PermissionDto {

    // Group notifications by type
    const notificationGroups: { [key: string]: string[] } = {};
    permission.accessPermissionNotifications?.forEach((n: any) => {
      if (!notificationGroups[n.type]) {
        notificationGroups[n.type] = [];
      }
      notificationGroups[n.type].push(n.email);
    });

    const notifications: {
      type: string;
      emails: string[];
    }[] = Object.entries(notificationGroups).map(([type, emails]) => ({
      type,
      emails,
    }));

    // Debug: Log each permission feature before filtering
    if (permission.accessPermissionFeatures) {
      permission.accessPermissionFeatures.forEach((pf: any, index: number) => {
        console.log(`  Processing Feature ${index + 1}:`, {
          featureId: pf.featureId,
          hasFeature: !!pf.feature,
          featureIdType: typeof pf.feature?.id,
          featureIdValue: pf.feature?.id
        });
      });
    }

    // Map features with their actions
    const features = permission.accessPermissionFeatures
      ?.filter((pf: any) => {
        const isValid = pf.feature && typeof pf.feature.id === 'number';
        if (!isValid) {
          console.log(`  FILTERED OUT: Feature with featureId ${pf.featureId} - feature:`, pf.feature);
        }
        return isValid;
      })
      .map((pf: any) => {
        return {
          id: pf.feature.id,
          actions: pf.actions?.map((a: any) => ({
            id: a.action.id,
            urn: a.action.urn,
            name: a.action.name,
          })) || [],
        };
      }) || [];

    return {
      id: permission.id,
      type: permission.type,
      name: permission.name,
      description: permission.description,
      state: permission.state,
      startDateTime: permission.startDateTime ? permission.startDateTime.toISOString() : null,
      endDateTime: permission.endDateTime ? permission.endDateTime.toISOString() : null,
      roles: permission.accessPermissionRoles?.map((pr: any) => ({
        id: pr.role.id,
        name: pr.role.name,
      })) || [],
      roleIds: permission.accessPermissionRoles?.map((pr: any) => pr.role.id) || [],
      permissionGroups: permission.accessPermissionGroups?.map((pg: any) => ({
        id: pg.permissionGroup.id,
        name: pg.permissionGroup.name,
      })) || [],
      features,
      tags: permission.accessPermissionTags?.map((t: any) => ({
        key: t.key,
        value: t.value,
      })) || [],
      notifications,
      changeLog: {
        createdBy: permission.createdByProfile?.email?.[0]?.emailAddress || null,
        createdByFullName: permission.createdByProfile?.firstName && permission.createdByProfile?.lastName
          ? `${permission.createdByProfile.firstName} ${permission.createdByProfile.lastName}`
          : null,
        createdByEmail: permission.createdByProfile?.email?.[0]?.emailAddress || null,
        createdDateTime: permission.createdAt.toISOString(),
        updatedBy: permission.updatedByProfile?.email?.[0]?.emailAddress || null,
        updatedByFullName: permission.updatedByProfile?.firstName && permission.updatedByProfile?.lastName
          ? `${permission.updatedByProfile.firstName} ${permission.updatedByProfile.lastName}`
          : null,
        updatedByEmail: permission.updatedByProfile?.email?.[0]?.emailAddress || null,
        updatedDateTime: permission.updatedAt.toISOString(),
        deletedBy: permission.deletedByProfile?.email?.[0]?.emailAddress || null,
        deletedByFullName: permission.deletedByProfile?.firstName && permission.deletedByProfile?.lastName
          ? `${permission.deletedByProfile.firstName} ${permission.deletedByProfile.lastName}`
          : null,
        deletedByEmail: permission.deletedByProfile?.email?.[0]?.emailAddress || null,
        deletedDateTime: permission.deletedAt ? permission.deletedAt.toISOString() : null,
        version: 1.0,
      },
      links: permission.accessPermissionLinks?.map((l: any) => ({
        rel: l.rel,
        href: l.href,
        method: l.method,
        contentType: l.contentType,
        authenticate: l.authenticate,
      })) || [],
    };
  }
}