import { injectable, inject } from 'inversify';
import { Prisma } from '@prisma/client';
import * as jsonpatch from 'fast-json-patch';
import TYPES from '../../../dependencyManager/types';
import { AccessFeatureRepository, AccessFeatureBasic, AccessActionWithAllRelations } from '../repository/accessFeatureRepository';
import {
  CreateFeatureDto,
  UpdateFeatureDto,
  ListFeaturesQueryDto,
  FeatureDto,
  FeatureListResponseDto,
  FeatureWithGroupDto,
  ActionDto,
  FeatureType,
  ActionDisplayLayoutType,
  ActionDependency,
} from '../dto/accessFeature.dto';
import { CustomError } from '../../../error/customError';
import { NotFoundError } from '../../../error/notFoundError';
import { HttpStatusCode } from 'axios';
import { JsonPatchHelper } from '../../utils/jsonPatchHelper';
import { AccessFeatureGroupRepository } from '../../accessFeatureGroup/repositories/accessFeatureGroupRepository';
import { MESSAGES } from '../../../utils/message';
import type { FeatureState } from '../dto/accessFeature.dto';
import { PlacementType } from '../dto/accessFeature.dto';

@injectable()
export class AccessFeatureService {
  constructor(
    @inject(TYPES.AccessFeatureRepository)
    private featureRepository: AccessFeatureRepository,
    @inject(TYPES.AccessFeatureGroupRepository)
    private featureGroupRepository: AccessFeatureGroupRepository,
  ) {}

  /**
   * Create a new feature with actions
   */
  async createFeature(
    featureGroupId: number,
    data: CreateFeatureDto
  ): Promise<FeatureDto> {
    // Verify feature group exists and is active
    const featureGroup = await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
      where: { 
        id: featureGroupId,
        state: 'ACTIVE',
      },
      include: {
        module: true
      }
    });
    
    if (!featureGroup) {
      throw new NotFoundError(MESSAGES.FEATURE_GROUP_NOT_FOUND);
    }

    // Verify module is active
    if (featureGroup.module.state !== 'ACTIVE') {
      throw new CustomError(
        MESSAGES.CANNOT_CREATE_FEATURE_IN_GROUP
          ? MESSAGES.CANNOT_CREATE_FEATURE_IN_GROUP(featureGroup.name, featureGroup.module.name)
          :MESSAGES.CANNOT_CREATE_FEATURE_IN_FEATURES_GROUP(featureGroup.name, featureGroup.module.name),
        HttpStatusCode.BadRequest 
      );
    }

    // Check URN uniqueness
    if (await this.featureRepository.isUrnExists(data.urn)) {
      throw new CustomError(
        MESSAGES.FEATURE_URN_ALREADY_EXISTS(data.urn),
        HttpStatusCode.BadRequest
      );
    }

    // Validate URN format (should follow pattern: module:featureGroup.feature)
    const expectedUrnPrefix: string = `${featureGroup.module.urn}:${featureGroup.name.toLowerCase().replace(/\s+/g, '-')}`;
    if (!data.urn.startsWith(expectedUrnPrefix)) {
      throw new CustomError(
        MESSAGES.FEATURE_URN_PATTERN(expectedUrnPrefix),
        HttpStatusCode.BadRequest
      );
    }

    // Validate actions if provided
    if (data.actions && data.actions.length > 0) {
      const actionErrors: string[] = [];
      const actionNames: Set<string> = new Set<string>();

      for (const action of data.actions) {
        // Check for duplicate names within the request
        if (actionNames.has(action.name)) {
          actionErrors.push(MESSAGES.FEATURE_ACTION_DUPLICATE(action.name));
        }
        actionNames.add(action.name);

        // Validate action state
        if (action.state && !['ENABLED', 'DISABLED'].includes(action.state)) {
          actionErrors.push(MESSAGES.FEATURE_ACTION_INVALID_STATE(action.state, action.name));
        }

        // Validate value type
        if (action.valueType && !['BOOLEAN', 'STRING', 'NUMBER'].includes(action.valueType)) {
          actionErrors.push(MESSAGES.FEATURE_ACTION_INVALID_TYPE(action.valueType, action.name));
        }

        // Validate default value matches value type
        if (action.defaultValue !== undefined && action.valueType) {
          const valueType = typeof action.defaultValue;
          if (
            (action.valueType === 'BOOLEAN' && valueType !== 'boolean') ||
            (action.valueType === 'STRING' && valueType !== 'string') ||
            (action.valueType === 'NUMBER' && valueType !== 'number')
          ) {
            actionErrors.push(MESSAGES.FEATURE_ACTION_TYPE_MISMATCH(action.name, action.valueType, valueType));
          }
        }
      }

      if (actionErrors.length > 0) {
        throw new CustomError(
          MESSAGES.FEATURE_ACTION_VALIDATION_ERRORS(actionErrors),
          HttpStatusCode.BadRequest
        );
      }
    }

    const createData: {
      featureGroup: { connect: { id: number } };
      type: string;
      name: string;
      urn: string;
      description: string;
      state: string;
      displayOrder: number;
      permissionKey: string;
      icon?: string | null;
      path?: string | null;
      required: boolean;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
      accessFeaturePlacements?: {
        create: Array<{
          placement: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureTags?: {
        create: Array<{
          key: string;
          value: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureNotifications?: {
        create: Array<{
          type: string;
          email: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureLinks?: {
        create: Array<{
          rel: string;
          href: string;
          method: string;
          contentType: string;
          authenticate?: boolean;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessActions?: {
        create: Array<{
          type: string;
          name: string;
          description: string;
          urn: string;
          property: string;
          valueType: string;
          defaultValue?: string | null;
          permissionKey: string;
          state: string;
          path?: string | null;
          displayOrder: number;
          required: boolean;
          createdByProfile: { connect: { id: number } };
          updatedByProfile: { connect: { id: number } };
          accessActionTags?: {
            create: Array<{
              key: string;
              value: string;
              createdBy: number;
              updatedBy: number;
            }>;
          };
          accessActionNotifications?: {
            create: Array<{
              type: string;
              email: string;
              createdBy: number;
              updatedBy: number;
            }>;
          };
          accessActionLinks?: {
            create: Array<{
              rel: string;
              href: string;
              method: string;
              contentType: string;
              authenticate?: boolean;
              createdBy: number;
              updatedBy: number;
            }>;
          };
        }>;
      };
    } = {
      featureGroup: { connect: { id: featureGroupId } },
      type: 'CUSTOM',
      name: data.name,
      urn: data.urn,
      description: data.description,
      state: data.state || 'ACTIVE',
      displayOrder: data.displayOrder || 1,
      permissionKey: data.name.toLowerCase().replace(/\s+/g, '_'),
      icon: data.icon,
      path: data.path,
      required: false,
      createdByProfile: { connect: { id: data.createdBy } },
      updatedByProfile: { connect: { id: data.updatedBy } },
      accessFeaturePlacements: data.placements
        ? {
            create: data.placements.map((placement) => ({
              placement,
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessFeatureTags: data.tags
        ? {
            create: data.tags.map((tag) => ({
              key: tag.key,
              value: tag.value,
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessFeatureNotifications: data.notifications
        ? {
            create: data.notifications.map((notification) => ({
              type: notification.type,
              email: notification.email,
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessFeatureLinks: data.links
        ? {
            create: data.links.map((link) => ({
              rel: link.rel,
              href: link.href,
              method: link.method,
              contentType: link.contentType,
              authenticate: link.authenticate ?? true,
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessActions: data.actions
        ? {
            create: data.actions.map((action, index) => ({
              type: 'CUSTOM',
              name: action.name,
              description: action.description,
              urn: `${data.urn}:${action.name.toLowerCase().replace(/\s+/g, '-')}`,
              property: action.property || action.name.toLowerCase().replace(/\s+/g, '_'),
              valueType: action.valueType || 'BOOLEAN',
              defaultValue: action.defaultValue?.toString() || 'true',
              permissionKey: `${data.urn}:${action.name.toLowerCase().replace(/\s+/g, '-')}`,
              state: action.state || 'ENABLED',
              path: action.path || `${data.path}/${action.name.toLowerCase().replace(/\s+/g, '-')}`,
              displayOrder: action.displayOrder || index + 1,
              required: action.required || false,
              createdByProfile: { connect: { id: data.createdBy } },
              updatedByProfile: { connect: { id: data.updatedBy } },
              accessActionTags: action.tags
                ? {
                    create: action.tags.map((tag) => ({
                      key: tag.key,
                      value: tag.value,
                      createdBy: data.createdBy,
                      updatedBy: data.updatedBy,
                    })),
                  }
                : undefined,
              accessActionNotifications: action.notifications
                ? {
                    create: action.notifications.map((notification) => ({
                      type: notification.type,
                      email: notification.email,
                      createdBy: data.createdBy,
                      updatedBy: data.updatedBy,
                    })),
                  }
                : undefined,
              accessActionLinks: action.links
                ? {
                    create: action.links.map((link) => ({
                      rel: link.rel,
                      href: link.href,
                      method: link.method,
                      contentType: link.contentType,
                      authenticate: link.authenticate ?? true,
                      createdBy: data.createdBy,
                      updatedBy: data.updatedBy,
                    })),
                  }
                : undefined,
            })),
          }
        : undefined,
    };

    const feature = await this.featureRepository.createFeature(createData);
    return this.mapToDto(feature);
  }

  /**
   * Update a feature with actions
   */
  async updateFeature(
    featureGroupId: number,
    featureId: number,
    data: UpdateFeatureDto
  ): Promise<FeatureDto> {
    
    // Defensive check to ensure both IDs are valid numbers
    if (!featureGroupId || typeof featureGroupId !== 'number' || isNaN(featureGroupId) ||
        !featureId || typeof featureId !== 'number' || isNaN(featureId)) {
      throw new NotFoundError(MESSAGES.FEATURE_NOT_FOUND_IN_GROUP);
    }

    // Verify feature exists in feature group
    const existing = await this.featureRepository.getFeatureByFeatureGroup(
      featureGroupId,
      featureId
    );

    if (existing) {
      console.log('  Existing feature ID:', existing.id, 'Name:', existing.name);
    }

    if (!existing) {
      throw new NotFoundError(MESSAGES.FEATURE_NOT_FOUND_IN_GROUP);
    }

    // Check URN uniqueness if updating
    if (data.urn && data.urn !== existing.urn) {
      if (await this.featureRepository.isUrnExists(data.urn, featureId)) {
        throw new CustomError(
          'Feature URN already exists',
          HttpStatusCode.BadRequest
        );
      }
    }

    const updateData: {
      name?: string;
      urn?: string;
      description?: string;
      state?: string;
      displayOrder?: number;
      icon?: string | null;
      path?: string | null;
      updatedByProfile?: { connect: { id: number } };
      accessFeaturePlacements?: {
        create: Array<{
          placement: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureTags?: {
        create: Array<{
          key: string;
          value: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureNotifications?: {
        create: Array<{
          type: string;
          email: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureLinks?: {
        create: Array<{
          rel: string;
          href: string;
          method: string;
          contentType: string;
          authenticate?: boolean;
          createdBy: number;
          updatedBy: number;
        }>;
      };
    } = {
      name: data.name,
      urn: data.urn,
      description: data.description,
      state: data.state,
      displayOrder: data.displayOrder,
      icon: data.icon,
      path: data.path,
      updatedByProfile: { connect: { id: data.updatedBy } },
    };

    // Handle placements update
    if (data.placements !== undefined) {
      await this.featureRepository.prisma.accessFeaturePlacement.deleteMany({
        where: { featureId },
      });
      
      if (data.placements.length > 0) {
        updateData.accessFeaturePlacements = {
          create: data.placements.map((placement) => ({
            placement,
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Handle tags update
    if (data.tags !== undefined) {
      await this.featureRepository.prisma.accessFeatureTag.deleteMany({
        where: { featureId },
      });
      
      if (data.tags.length > 0) {
        updateData.accessFeatureTags = {
          create: data.tags.map((tag) => ({
            key: tag.key,
            value: tag.value,
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    // Prepare action operations
    let actionOperations;
    if (data.actions) {
      actionOperations = {
        create: data.actions.create?.map((action, index) => ({
          type: 'CUSTOM',
          name: action.name,
          description: action.description,
          urn: `${existing.urn}:${action.name.toLowerCase().replace(/\s+/g, '-')}`,
          property: action.property || action.name.toLowerCase().replace(/\s+/g, '_'),
          valueType: action.valueType || 'BOOLEAN',
          defaultValue: action.defaultValue?.toString() || 'true',
          permissionKey: `${existing.urn}:${action.name.toLowerCase().replace(/\s+/g, '-')}`,
          state: action.state || 'ENABLED',
          path: action.path || `${existing.path}/${action.name.toLowerCase().replace(/\s+/g, '-')}`,
          displayOrder: action.displayOrder || index + 1,
          required: action.required || false,
          createdByProfile: { connect: { id: data.updatedBy } },
          updatedByProfile: { connect: { id: data.updatedBy } },
          accessActionTags: action.tags
            ? {
                create: action.tags.map((tag) => ({
                  key: tag.key,
                  value: tag.value,
                  createdBy: data.updatedBy,
                  updatedBy: data.updatedBy,
                })),
              }
            : undefined,
          accessActionNotifications: action.notifications
            ? {
                create: action.notifications.map((notification) => ({
                  type: notification.type,
                  email: notification.email,
                  createdBy: data.updatedBy,
                  updatedBy: data.updatedBy,
                })),
              }
            : undefined,
          accessActionLinks: action.links
            ? {
                create: action.links.map((link) => ({
                  rel: link.rel,
                  href: link.href,
                  method: link.method,
                  contentType: link.contentType,
                  authenticate: link.authenticate ?? true,
                  createdBy: data.updatedBy,
                  updatedBy: data.updatedBy,
                })),
              }
            : undefined,
        })),
        update: data.actions.update?.map((action) => ({
          id: action.id,
          data: {
            name: action.name,
            description: action.description,
            state: action.state,
            displayOrder: action.displayOrder,
            updatedByProfile: { connect: { id: data.updatedBy } },
          },
        })),
        delete: data.actions.delete,
      };
    }

    const feature: AccessFeatureBasic = await this.featureRepository.updateFeature(
      featureId,
      updateData,
      actionOperations
    );
    
    return this.mapToDto(feature);
  }

  /**
   * List features with filtering
   */
  async listFeatures(
    query: ListFeaturesQueryDto
  ): Promise<FeatureListResponseDto> {
    const featureGroupIds: number[] = Array.isArray(query.featureGroupId) 
      ? query.featureGroupId 
      : query.featureGroupId 
        ? [query.featureGroupId] 
        : [];

    if (featureGroupIds.length === 0) {
      return { data: [], totalCount: 0, offset: query.offset || 0, limit: query.limit || 10, page: 1, totalPages: 0 };
    }

    const offset:number = query.offset || 0;
    const limit:number = query.limit || 10;

    const [features, totalCount]: [AccessFeatureBasic[], number] = await this.featureRepository.getFeaturesByGroupsAndPlacements(
      featureGroupIds,
      query.placements,
      offset,
      limit
    );

    const data = features.map(f => this.mapToDto(f));

    const page = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(totalCount / limit);
    
    return {
      data,
      totalCount,
      offset,
      limit,
      page,
      totalPages,
    };
  }

  /**
   * Get a single feature by ID
   */
  async getFeatureById(featureId: number): Promise<FeatureWithGroupDto | null> {
    
    // Defensive check to ensure featureId is a valid number
    if (!featureId || typeof featureId !== 'number' || isNaN(featureId)) {
      return null;
    }

    const feature = await this.featureRepository.getFeatureById(featureId);
    
    if (feature) {
      console.log('  Feature ID:', feature.id, 'Name:', feature.name);
    }
    
    if (!feature) {
      console.log('  Feature not found in repository - returning null');
      return null;
    }

    return {
      ...this.mapToDto(feature),
      featureGroup: feature.featureGroup,
    };
  }

  /**
   * Get features by feature group
   */
  async getFeaturesByFeatureGroup(
    featureGroupId: number,
    query: {
      placements?: string[];
      state?: string;
      includeDeleted?: boolean;
      offset?: number;
      limit?: number;
    }
  ): Promise<FeatureListResponseDto> {
     const offset: number = Number(query.offset) || 0;
    const limit: number = Number(query.limit) || 10;
    const [features, totalCount] = await this.featureRepository.getFeaturesByFeatureGroup(
      featureGroupId,
      { ...query, offset, limit }
    );

    const data = features.map(f => this.mapToDto(f));
    const page: number = Math.floor(offset / limit) + 1;
    const totalPages: number = Math.ceil(totalCount / limit);

    return {
      data,
      totalCount,
      offset,
      limit,
      page,
      totalPages,
    };
  }

  /**
   * Get a specific feature within a feature group
   */
  async getFeatureByFeatureGroup(
    featureGroupId: number,
    featureId: number
  ): Promise<FeatureDto | null> {
    // Defensive check to ensure both IDs are valid numbers
    if (!featureGroupId || typeof featureGroupId !== 'number' || isNaN(featureGroupId) ||
        !featureId || typeof featureId !== 'number' || isNaN(featureId)) {
      return null;
    }

    const feature = await this.featureRepository.getFeatureByFeatureGroup(
      featureGroupId,
      featureId
    );

    return feature ? this.mapToDto(feature) : null;
  }

  /**
   * Patch a feature using JSON Patch
   */
  async patchFeature(
    featureId: number,
    operations: jsonpatch.Operation[],
    updatedBy
  ): Promise<FeatureDto> {
    
    // Defensive check to ensure featureId is a valid number
    if (!featureId || typeof featureId !== 'number' || isNaN(featureId)) {
      console.log('  INVALID featureId - throwing error');
      throw new NotFoundError(MESSAGES.FEATURE_NOT_FOUND);
    }

    // Get current feature
    const currentFeature = await this.featureRepository.getFeatureById(featureId);

    if (currentFeature) {
      console.log('  Current feature ID:', currentFeature.id, 'Name:', currentFeature.name);
    }

    if (!currentFeature) {
      console.log('  Feature not found in repository - throwing error');
      throw new NotFoundError(MESSAGES.FEATURE_NOT_FOUND);
    }

    // Sanitize operations
    const sanitizedOperations = JsonPatchHelper.sanitizeOperations(operations);

    // Validate operations against restricted paths
    const restrictedPaths: string[] = [
      ...JsonPatchHelper.AUDIT_RESTRICTED_PATHS,
      '/featureGroupId', // Cannot change feature group
      '/urn', // URN should not be changed via patch
    ];
    
    JsonPatchHelper.validateOperations(sanitizedOperations, restrictedPaths);

    // Convert to DTO for patching
    const currentDto: FeatureDto = this.mapToDto(currentFeature);

    // Create a safe patchable object
    const patchTarget = {
      name: currentDto.name,
      description: currentDto.description,
      displayOrder: currentDto.displayOrder,
      icon: currentDto.icon,
      path: currentDto.path,
      placements: currentDto.placements,
      tags: currentDto.tags,
      notifications: currentDto.notifications,
      links: currentDto.links,
      actions: currentDto.supportedActions.map(action => ({
        id: action.id,
        name: action.name,
        description: action.description,
        displayOrder: action.displayOrder,
        tags: action.tags,
        notifications: action.notifications,
        links: action.links,
      })),
    };

    // Apply patches
    const patchResult = jsonpatch.applyPatch(patchTarget, sanitizedOperations, true);
    
    if (!patchResult.newDocument) {
      throw new CustomError(
        MESSAGES.JSON_PATCH_TEST_OPERATION_FAILED,
        HttpStatusCode.BadRequest
      );
    }

    // Prepare update data
    const updateData: UpdateFeatureDto = {
      name: patchTarget.name,
      description: patchTarget.description,
      displayOrder: patchTarget.displayOrder,
      icon: patchTarget.icon || undefined,
      path: patchTarget.path || undefined,
      placements: patchTarget.placements,
      tags: patchTarget.tags,
      notifications: patchTarget.notifications?.map(n => 
        n.emails?.map(email => ({ type: n.type, email }))
      ).flat() || [],
      links: patchTarget.links,
      updatedBy,
    };

    // Handle action updates if any
    if (patchTarget.actions) {
      const currentActionIds: number[] = currentDto.supportedActions.map(a => a.id);
      const patchedActionIds: number[] = patchTarget.actions.map(a => a.id).filter(id => id !== undefined);
      
      updateData.actions = {
        update: patchTarget.actions
          .filter(action => action.id && currentActionIds.includes(action.id))
          .map(action => ({
            id: action.id,
            name: action.name,
            description: action.description,
            displayOrder: action.displayOrder,
            tags: action.tags,
            notifications: action.notifications?.map(n => 
              n.emails?.map(email => ({ type: n.type, email }))
            ).flat() || [],
            links: action.links,
          })),
        create: patchTarget.actions
          .filter(action => !action.id)
          .map(action => ({
            name: action.name,
            description: action.description,
            displayOrder: action.displayOrder,
            tags: action.tags,
            notifications: action.notifications?.map(n => 
              n.emails?.map(email => ({ type: n.type, email }))
            ).flat() || [],
            links: action.links,
          })),
        delete: currentActionIds.filter(id => !patchedActionIds.includes(id)),
      };
    }

    // Use existing update method
    return await this.updateFeature(
      currentFeature.featureGroupId,
      featureId,
      updateData
    );
  }

  /**
   * Delete a feature (soft delete)
   */
  async deleteFeature(
    featureGroupId: number,
    featureId: number,
  ): Promise<void> {
    
    // Defensive check to ensure both IDs are valid numbers
    if (!featureGroupId || typeof featureGroupId !== 'number' || isNaN(featureGroupId) ||
        !featureId || typeof featureId !== 'number' || isNaN(featureId)) {
      throw new NotFoundError('Feature not found in the specified feature group');
    }

    const feature: AccessFeatureBasic | null = await this.featureRepository.getFeatureByFeatureGroup(
      featureGroupId,
      featureId
    );

    if (feature) {
      console.log('  Feature ID:', feature.id, 'Name:', feature.name);
    }

    if (!feature) {
      throw new NotFoundError('Feature not found in the specified feature group');
    }

    await this.featureRepository.deleteFeature(featureId);
  }

  /**
   * Map entity to DTO
   */
  public mapToDto(feature: AccessFeatureBasic): FeatureDto {
    // Group notifications by type
    const notificationGroups: Map<string, string[]> = new Map<string, string[]>();
    feature.accessFeatureNotifications?.forEach((n) => {
      if (!notificationGroups.has(n.type)) {
        notificationGroups.set(n.type, []);
      }
      notificationGroups.get(n.type)!.push(n.email);
    });

    return {
      id: feature.id,
      type: feature.type as FeatureType,
      name: feature.name,
      urn: feature.urn,
      description: feature.description,
      state: feature.state as FeatureState,
      displayOrder: feature.displayOrder,
      permissionKey: feature.urn,
      icon: feature.icon,
      path: feature.path,
      required: false,
      supportedActions: feature.accessActions?.map((action) => this.mapActionToDto(action)) || [],
      actionDisplayConfig: {
        layoutType: 'NAMED' as ActionDisplayLayoutType,
      },
      featureGroup: {
        id: feature.featureGroupId,
      },
      placements: feature.accessFeaturePlacements?.map((p) => p.placement) as unknown as PlacementType[] || [],
      tags: feature.accessFeatureTags?.map((t) => ({
        key: t.key,
        value: t.value,
      })) || [],
      notifications: Array.from(notificationGroups.entries()).map(([type, emails]) => ({
        type,
        emails,
      })),
      changeLog: {
        createdBy: feature.createdBy,
        createdDateTime: feature.createdAt.toISOString(),
        updatedBy: feature.updatedBy,
        updatedDateTime: feature.updatedAt.toISOString(),
      },
      links: feature.accessFeatureLinks?.map((l) => ({
        rel: l.rel,
        href: l.href,
        method: l.method,
        contentType: l.contentType,
        authenticate: l.authenticate,
      })) || [],
    };
  }

  /**
   * Map action entity to DTO
   */
  public mapActionToDto(action: AccessActionWithAllRelations): ActionDto {
    // Group notifications by type
    const notificationGroups: Map<string, string[]> = new Map<string, string[]>();
    action.accessActionNotifications?.forEach((n) => {
      if (!notificationGroups.has(n.type)) {
        notificationGroups.set(n.type, []);
      }
      notificationGroups.get(n.type)!.push(n.email);
    });

    // Parse dependencies
    const dependencies: ActionDependency[] = [];

    // Parse conflicts
    const conflicts: string[] = [];

    // Parse value
    let defaultValue: boolean | string | number = true;

    return {
      id: action.id,
      type: action.type as FeatureType,
      name: action.name,
      description: action.description,
      urn: action.urn,
      property: action.name,
      value: {
        type: 'BOOLEAN' as 'BOOLEAN' | 'STRING' | 'NUMBER',
        defaultValue,
      },
      state: 'ENABLED' as 'ENABLED' | 'DISABLED',
      permissionKey: action.urn,
      path: action.path || '',
      displayOrder: action.displayOrder,
      required: false,
      dependencies,
      conflicts,
      tags: action.accessActionTags?.map((t) => ({
        key: t.key,
        value: t.value,
      })) || [],
      notifications: Array.from(notificationGroups.entries()).map(([type, emails]) => ({
        type,
        emails,
      })),
      changeLog: {
      createdBy: (action as any).createdBy,
      createdDateTime: (action as any).createdAt ? (action as any).createdAt.toISOString() : new Date().toISOString(),
      updatedBy: (action as any).updatedBy,
      updatedDateTime: (action as any).updatedAt ? (action as any).updatedAt.toISOString() : new Date().toISOString(),
},
      links: action.accessActionLinks?.map((l) => ({
        rel: l.rel,
        href: l.href,
        method: l.method,
        contentType: l.contentType,
        authenticate: l.authenticate,
      })) || [],
    };
  }
}