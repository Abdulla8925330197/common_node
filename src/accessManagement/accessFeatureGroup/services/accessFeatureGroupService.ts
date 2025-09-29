import { injectable, inject } from 'inversify';
import { Prisma } from '@prisma/client';
import * as jsonpatch from 'fast-json-patch';
import TYPES from '../../../dependencyManager/types';
import { AccessFeatureGroupRepository } from '../repositories/accessFeatureGroupRepository';
import { AccessModuleRepository, ModuleWithAllRelations } from '../../accessModule/repositories/accessModuleRepository';
import { AccessFeatureService } from '../../accessFeature/service/accessFeatureService';
import {
  CreateFeatureGroupDto,
  UpdateFeatureGroupDto,
  PatchFeatureGroupDto,
  ListFeatureGroupsQueryDto,
  FeatureGroupDto,
  FeatureGroupWithFeaturesDto,
  FeatureGroupListResponseDto,
  FeatureGroupHierarchyNode,
  FeatureGroupHierarchyResponseDto,
  FeatureGroupType,
  FeatureDisplayLayoutType,
  ActionDisplayLayoutType,
  FeatureGroupState,
} from '../dto/accessFeatureGroup.dto';
import { CustomError } from '../../../error/customError';
import { NotFoundError } from '../../../error/notFoundError';
import { HttpStatusCode } from 'axios';
import { HierarchyBuilder } from '../../utils/hierarchyBuilder';
import { JsonPatchHelper } from '../../utils/jsonPatchHelper';
import { MESSAGES } from '../../../utils/message';
import { AccessFeatureBasic } from '../../accessFeature/repository/accessFeatureRepository';
import { DisplayLayoutType } from '../../accessModule/dto/accessModule.dto';
import { PlacementType } from '../../accessModule/dto/accessModule.dto';

type AccessFeatureGroupWithAllRelations = {
  id: number;
  createdAt: Date;
  createdBy: number;
  updatedAt: Date;
  updatedBy: number;
  type: string;
  name: string;
  urn: string;
  description: string;
  state: string;
  displayOrder: number;
  icon: string | null;
  path: string | null;
  moduleId: number;
  parentId: number | null;
  level: number;
  materializedPath: string | null;
  hasChildren: boolean;
  childrenDisplayLayoutType: string | null;
  childrenDisplayLayoutModel: string | null;
  featureDisplayLayoutType: string | null;
  featureDisplayLayoutModel: string | null;
  actionDisplayLayoutType: string | null;
  actionDisplayLayoutModel: string | null;
  createdByProfile?: {
    id: number;
    name: string;
    email: string;
  };
  updatedByProfile?: {
    id: number;
    name: string;
    email: string;
  };
  module?: {
    id: number;
    name: string;
    urn: string;
    state: string;
  };
  parent?: AccessFeatureGroupWithAllRelations | null;
  children?: AccessFeatureGroupWithAllRelations[];
  accessFeatures?: Array<{
    id: number;
    name: string;
    urn: string;
    description: string;
    state: string;
    displayOrder: number;
    permissionKey: string;
    icon: string | null;
    path: string | null;
    required: boolean;
    type: string;
    createdAt: Date;
    createdBy: number;
    updatedAt: Date;
    updatedBy: number;
    actionDisplayLayoutType: string | null;
    actionDisplayLayoutModel: string | null;
  }>;
  accessFeatureGroupPlacements?: Array<{
    id: number;
    placement: string;
    createdAt: Date;
    createdBy: number;
    updatedAt: Date;
    updatedBy: number;
  }>;
  accessFeatureGroupTags?: Array<{
    id: number;
    key: string;
    value: string;
    createdAt: Date;
    createdBy: number;
    updatedAt: Date;
    updatedBy: number;
  }>;
  accessFeatureGroupNotifications?: Array<{
    id: number;
    type: string;
    email: string;
    createdAt: Date;
    createdBy: number;
    updatedAt: Date;
    updatedBy: number;
  }>;
  accessFeatureGroupLinks?: Array<{
    id: number;
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
    createdAt: Date;
    createdBy: number;
    updatedAt: Date;
    updatedBy: number;
  }>;
};

@injectable()
export class FeatureGroupService {
  constructor(
    @inject(TYPES.AccessFeatureGroupRepository)
    private featureGroupRepository: AccessFeatureGroupRepository,
    @inject(TYPES.ModuleRepository)
    private moduleRepository: AccessModuleRepository,
    @inject(TYPES.AccessFeatureService)
    private featureService: AccessFeatureService,
  ) {}

  /**
   * Create a new feature group
   */
  async createFeatureGroup(
    moduleId: number,
    data: CreateFeatureGroupDto,
  ): Promise<FeatureGroupDto> {
    // Verify module exists and is active
    const module: ModuleWithAllRelations | null = await this.moduleRepository.findById(moduleId);
    if (!module) {
      throw new NotFoundError(MESSAGES.ACCESS_MODULE_NOT_FOUND);
    }

    if (module.state !== 'ACTIVE') {
      throw new CustomError(
        MESSAGES.CANNOT_CREATE_FEATURE_GROUP_IN_MODULE
          ? MESSAGES.CANNOT_CREATE_FEATURE_GROUP_IN_MODULE(module.name, module.state)
          : `Cannot create feature group in module '${module.name}' because it is ${module.state}`,
        HttpStatusCode.BadRequest,
      );
    }

    // Check name uniqueness within the module
    const existingGroup =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
        where: {
          name: data.name,
          moduleId: moduleId,
        },
      });

    if (existingGroup) {
      throw new CustomError(
        MESSAGES.FEATURE_GROUP_ALREADY_EXISTS(data.name, module.name),
        HttpStatusCode.BadRequest,
      );
    }

    // Validate parent feature group if provided
    let level = 0;
    if (data.parentId) {
      const parent =
        await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
          where: {
            id: data.parentId,
            moduleId: moduleId,
            state: 'ACTIVE',
          },
        });

      if (!parent) {
        throw new NotFoundError(MESSAGES.FEATURE_GROUP_PARENT_NOT_FOUND);
      }

      // Check for circular reference
      if (parent.level >= 3) {
        throw new CustomError(
          MESSAGES.FEATURE_GROUP_MAX_NESTING,
          HttpStatusCode.BadRequest,
        );
      }

      level = parent.level + 1;
    }

    // Validate display layout types
    if (
      data.displayLayoutType &&
      !['SEGMENT', 'TAB', 'CARD'].includes(data.displayLayoutType)
    ) {
      throw new CustomError(
        MESSAGES.FEATURE_GROUP_DISPLAY_LAYOUT_INVALID(data.displayLayoutType),
        HttpStatusCode.BadRequest,
      );
    }

    if (
      data.featureDisplayLayoutType &&
      ![
        'SPACE_BETWEEN',
        'SPACE_ROUND',
        'ACTION_ONLY',
        'SPACE_BETWEEN_WITH_ACTION_NAME',
      ].includes(data.featureDisplayLayoutType)
    ) {
      throw new CustomError(
        MESSAGES.FEATURE_GROUP_FEATURE_LAYOUT_INVALID(data.featureDisplayLayoutType),
        HttpStatusCode.BadRequest,
      );
    }

    if (
      data.actionDisplayLayoutType &&
      !['STACK', 'LIST', 'GRID'].includes(data.actionDisplayLayoutType)
    ) {
      throw new CustomError(
        MESSAGES.FEATURE_GROUP_ACTION_LAYOUT_INVALID(data.actionDisplayLayoutType),
        HttpStatusCode.BadRequest,
      );
    }

    // Validate cardConfig is provided when layoutType is CARD
    if (data.displayLayoutType === 'CARD' && !data.displayLayoutModel) {
      throw new CustomError(
        MESSAGES.FEATURE_GROUP_CARD_MODEL_REQUIRED,
        HttpStatusCode.BadRequest,
      );
    }

    const createData: {
      module: { connect: { id: number } };
      type: string;
      name: string;
      urn: string;
      description: string;
      state: string;
      displayOrder: number;
      icon?: string | null;
      childrenDisplayLayoutType?: string | null;
      childrenDisplayLayoutModel?: string | null;
      featureDisplayLayoutType?: string | null;
      featureDisplayLayoutModel?: string | null;
      actionDisplayLayoutType?: string | null;
      actionDisplayLayoutModel?: string | null;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
      parent?: { connect: { id: number } };
      accessFeatureGroupPlacements?: {
        create: Array<{
          placement: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureGroupTags?: {
        create: Array<{
          key: string;
          value: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureGroupNotifications?: {
        create: Array<{
          type: string;
          email: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureGroupLinks?: {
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
      module: { connect: { id: moduleId } },
      type: 'CUSTOM',
      name: data.name,
      urn: `${module.urn}:${data.name.toLowerCase().replace(/\s+/g, '-')}`,
      description: data.description,
      state: data.state || 'ACTIVE',
      displayOrder: data.displayOrder || 1,
      icon: data.icon,
      childrenDisplayLayoutType: data.displayLayoutType,
      childrenDisplayLayoutModel: data.displayLayoutModel
        ? JSON.stringify(data.displayLayoutModel)
        : null,
      featureDisplayLayoutType: data.featureDisplayLayoutType,
      featureDisplayLayoutModel: data.featureDisplayLayoutModel
        ? JSON.stringify(data.featureDisplayLayoutModel)
        : null,
      actionDisplayLayoutType: data.actionDisplayLayoutType,
      actionDisplayLayoutModel: data.actionDisplayLayoutModel
        ? JSON.stringify(data.actionDisplayLayoutModel)
        : null,
      createdByProfile: { connect: { id: data.createdBy } },
      updatedByProfile: { connect: { id: data.updatedBy } },
      parent: data.parentId ? { connect: { id: data.parentId } } : undefined,
      accessFeatureGroupPlacements: data.placements
        ? {
            create: data.placements.map((placement) => ({
              placement,
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessFeatureGroupTags: data.tags
        ? {
            create: data.tags.map((tag) => ({
              key: tag.key,
              value: tag.value,
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessFeatureGroupNotifications: data.notifications
        ? {
            create: data.notifications.map((notification) => ({
              type: notification.type,
              email: notification.email,
              createdBy: data.createdBy,
              updatedBy: data.updatedBy,
            })),
          }
        : undefined,
      accessFeatureGroupLinks: data.links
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
    };

    const featureGroup =
      await this.featureGroupRepository.createFeatureGroup(createData);
    return this.mapToDto(featureGroup as AccessFeatureGroupWithAllRelations);
  }

  /**
   * Update a feature group
   */
  async updateFeatureGroup(
    moduleId: number,
    featureGroupId: number,
    data: UpdateFeatureGroupDto,
  ): Promise<FeatureGroupDto> {
    // Verify feature group exists in module
    const existing =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
        where: {
          id: featureGroupId,
          moduleId: moduleId,
        },
      });

    if (!existing) {
      throw new NotFoundError('Feature group not found');
    }

    // Validate parent if changing
    if (data.parentId !== undefined && data.parentId !== existing.parentId) {
      if (data.parentId === featureGroupId) {
        throw new CustomError(
          'Feature group cannot be its own parent',
          HttpStatusCode.BadRequest,
        );
      }

      if (data.parentId) {
        const parent =
          await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst(
            {
              where: {
                id: data.parentId,
                moduleId: moduleId,
              },
            },
          );

        if (!parent) {
          throw new NotFoundError(
            'Parent feature group not found in the specified module',
          );
        }

        // Check for circular reference
        if (await this.checkCircularReference(featureGroupId, data.parentId)) {
          throw new CustomError(
            'Circular reference detected',
            HttpStatusCode.BadRequest,
          );
        }
      }
    }

    const updateData: {
      name?: string;
      description?: string;
      state?: string;
      displayOrder?: number;
      icon?: string | null;
      childrenDisplayLayoutType?: string | null;
      childrenDisplayLayoutModel?: string | null;
      featureDisplayLayoutType?: string | null;
      featureDisplayLayoutModel?: string | null;
      actionDisplayLayoutType?: string | null;
      actionDisplayLayoutModel?: string | null;
      updatedByProfile?: { connect: { id: number } };
      parent?: { connect: { id: number } } | { disconnect: boolean } | undefined;
      accessFeatureGroupPlacements?: {
        create: Array<{
          placement: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureGroupTags?: {
        create: Array<{
          key: string;
          value: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureGroupNotifications?: {
        create: Array<{
          type: string;
          email: string;
          createdBy: number;
          updatedBy: number;
        }>;
      };
      accessFeatureGroupLinks?: {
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
      description: data.description,
      state: data.state,
      displayOrder: data.displayOrder,
      icon: data.icon,
      childrenDisplayLayoutType: data.displayLayoutType,
      childrenDisplayLayoutModel: data.displayLayoutModel
        ? JSON.stringify(data.displayLayoutModel)
        : undefined,
      featureDisplayLayoutType: data.featureDisplayLayoutType,
      featureDisplayLayoutModel: data.featureDisplayLayoutModel
        ? JSON.stringify(data.featureDisplayLayoutModel)
        : undefined,
      actionDisplayLayoutType: data.actionDisplayLayoutType,
      actionDisplayLayoutModel: data.actionDisplayLayoutModel
        ? JSON.stringify(data.actionDisplayLayoutModel)
        : undefined,
      updatedByProfile: { connect: { id: data.updatedBy } },
      parent:
        data.parentId !== undefined
          ? data.parentId
            ? { connect: { id: data.parentId } }
            : { disconnect: true }
          : undefined,
    };

    // Handle placements update
    if (data.placements !== undefined) {
      await this.featureGroupRepository.prisma.accessFeatureGroupPlacement.deleteMany(
        {
          where: { featureGroupId },
        },
      );

      if (data.placements.length > 0) {
        updateData.accessFeatureGroupPlacements = {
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
      await this.featureGroupRepository.prisma.accessFeatureGroupTag.deleteMany(
        {
          where: { featureGroupId },
        },
      );

      if (data.tags.length > 0) {
        updateData.accessFeatureGroupTags = {
          create: data.tags.map((tag) => ({
            key: tag.key,
            value: tag.value,
            createdBy: data.updatedBy,
            updatedBy: data.updatedBy,
          })),
        };
      }
    }

    const featureGroup = await this.featureGroupRepository.updateFeatureGroup(
      featureGroupId,
      updateData,
    );

    return this.mapToDto(featureGroup as AccessFeatureGroupWithAllRelations);
  }

  /**
   * List feature groups with filtering
   */
  async listFeatureGroups(
    query: ListFeatureGroupsQueryDto,
  ): Promise<FeatureGroupListResponseDto> {
    const moduleIds = Array.isArray(query.moduleId)
      ? query.moduleId
      : query.moduleId
        ? [query.moduleId]
        : [];

    if (moduleIds.length === 0) {
      return { data: [], totalCount: 0, offset: query.offset || 0, limit: query.limit || 10, page: 1, totalPages: 0 };
    }

    const offset = query.offset || 0;
    const limit = query.limit || 10;

    const [featureGroups, totalCount] = await this.featureGroupRepository.getFeatureGroupsByModulesAndPlacements(
      moduleIds,
      query.placements,
      offset,
      limit
      );

    const data = featureGroups.map((fg) => this.mapToDto(fg as AccessFeatureGroupWithAllRelations));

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
   * Helper function to create recursive include for feature groups
   */
  private getRecursiveFeatureGroupInclude(maxDepth: number = 10): {
    accessFeatureGroupPlacements?: boolean;
    accessFeatureGroupTags?: boolean;
    accessFeatureGroupNotifications?: boolean;
    accessFeatureGroupLinks?: boolean;
    accessFeatures?: {
      where?: {};
      include?: {
        accessActions?: {
          include?: {
            accessActionTags?: boolean;
            accessActionNotifications?: boolean;
            accessActionLinks?: boolean;
          };
          orderBy?: { displayOrder: 'asc' };
        };
        accessFeaturePlacements?: boolean;
        accessFeatureTags?: boolean;
        accessFeatureNotifications?: boolean;
        accessFeatureLinks?: boolean;
      };
      orderBy?: { displayOrder: 'asc' };
    };
    children?: {
      include?: any;
      orderBy?: Array<{ displayOrder: 'asc' } | { name: 'asc' }>;
    };
  } {
    const createInclude = (depth: number): {
      accessFeatureGroupPlacements?: boolean;
      accessFeatureGroupTags?: boolean;
      accessFeatureGroupNotifications?: boolean;
      accessFeatureGroupLinks?: boolean;
      accessFeatures?: {
        where?: {};
        include?: {
          accessActions: {
            include: {
              accessActionTags: boolean;
              accessActionNotifications: boolean;
              accessActionLinks: boolean;
            };
            orderBy: { displayOrder: 'asc' };
          };
          accessFeaturePlacements: boolean;
          accessFeatureTags: boolean;
          accessFeatureNotifications: boolean;
          accessFeatureLinks: boolean;
        };
        orderBy: { displayOrder: 'asc' };
      };
      children?: {
        include?: any;
        orderBy?: Array<{ displayOrder: 'asc' } | { name: 'asc' }>;
      };
    } => {
      if (depth <= 0) {
        return {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupNotifications: true,
          accessFeatureGroupLinks: true,
          accessFeatures: {
            where: {},
            include: {
              accessActions: {
                include: {
                  accessActionTags: true,
                  accessActionNotifications: true,
                  accessActionLinks: true,
                },
                orderBy: { displayOrder: 'asc' },
              },
              accessFeaturePlacements: true,
              accessFeatureTags: true,
              accessFeatureNotifications: true,
              accessFeatureLinks: true,
            },
            orderBy: { displayOrder: 'asc' },
          },
        };
      }

      return {
        accessFeatureGroupPlacements: true,
        accessFeatureGroupTags: true,
        accessFeatureGroupNotifications: true,
        accessFeatureGroupLinks: true,
        accessFeatures: {
          where: {},
          include: {
            accessActions: {
              include: {
                accessActionTags: true,
                accessActionNotifications: true,
                accessActionLinks: true,
              },
              orderBy: { displayOrder: 'asc' },
            },
            accessFeaturePlacements: true,
            accessFeatureTags: true,
            accessFeatureNotifications: true,
            accessFeatureLinks: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
        children: {
          include: createInclude(depth - 1),
          orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        },
      };
    };

    return createInclude(maxDepth);
  }

  /**
   * Get feature groups by module ID
   */
  async getFeatureGroupsByModule(
    moduleId: number,
    query: {
      placements?: string[];
      state?: string;
      includeDeleted?: boolean;
      offset?: number;
      limit?: number;
    },
  ): Promise<FeatureGroupListResponseDto> {
    const whereClause: {
      moduleId?: number;
      state?: string;
      parentId?: number | null;
      accessFeatureGroupPlacements?: {
        some: {
          placement: { in: string[] };
        };
      };
    } = {
      moduleId,
      state: query.state,
      // Only return top-level feature groups (parentId is null)
      parentId: null,
    };

    if (query.placements && query.placements.length > 0) {
      whereClause.accessFeatureGroupPlacements = {
        some: {
          placement: { in: query.placements },
        },
      };
    }

    // Convert offset and limit to numbers to ensure correct types for Prisma
    const offset = Number(query.offset) || 0;
    const limit = Number(query.limit) || 10;

    // Use recursive include to get all nested children
    const recursiveInclude = this.getRecursiveFeatureGroupInclude();

    const [featureGroups, totalCount] = await Promise.all([
      this.featureGroupRepository.prisma.accessFeatureGroup.findMany({
        where: whereClause,
        include: recursiveInclude,
        orderBy: [{ level: 'asc' }, { displayOrder: 'asc' }],
      skip: offset,
        take: limit,
      }),
      this.featureGroupRepository.prisma.accessFeatureGroup.count({ where: whereClause }),
    ]);

    const data = featureGroups.map((fg) => this.mapToDto(fg as unknown as AccessFeatureGroupWithAllRelations));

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
   * Get feature group hierarchy for a module
   */
  async getFeatureGroupHierarchy(
    moduleId: number,
    options: {
      placements?: string[];
    },
  ): Promise<FeatureGroupHierarchyResponseDto> {
    const hierarchy =
      await this.featureGroupRepository.getFeatureGroupHierarchy(moduleId, {
        placements: options.placements,
        includeDeleted: false,
        includeFeatures: true,
      });

    const totalCount = this.countNodesInHierarchy(hierarchy as unknown as AccessFeatureGroupWithAllRelations[]);

    return {
      featureGroups: hierarchy as unknown as FeatureGroupHierarchyNode[],
      totalCount,
    };
  }

  /**
   * Get a single feature group by ID
   */
  async getFeatureGroupById(
    featureGroupId: number,
  ): Promise<FeatureGroupDto | null> {
    const featureGroup =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
        where: {
          id: featureGroupId,
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupNotifications: true,
          accessFeatureGroupLinks: true,
          children: {
            include: {
              accessFeatureGroupPlacements: true,
              accessFeatureGroupTags: true,
              accessFeatureGroupNotifications: true,
              accessFeatureGroupLinks: true,
            },
            orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
          },
        },
      });

    return featureGroup ? this.mapToDto(featureGroup as unknown as AccessFeatureGroupWithAllRelations) : null;
  }

  /**
   * Get child feature groups
   */
  async getChildFeatureGroups(parentId: number): Promise<FeatureGroupDto[]> {
    const children =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findMany({
        where: {
          parentId,
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupNotifications: true,
          accessFeatureGroupLinks: true,
        },
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      });

    return children.map((child) => this.mapToDto(child as AccessFeatureGroupWithAllRelations));
  }

  /**
   * Get a feature group within a specific module
   */
  async getFeatureGroupByModule(
    moduleId: number,
    featureGroupId: number,
  ): Promise<FeatureGroupWithFeaturesDto | null> {
    const featureGroup =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
        where: {
          id: featureGroupId,
          moduleId,
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupNotifications: true,
          accessFeatureGroupLinks: true,
          children: {
            include: {
              accessFeatureGroupPlacements: true,
              accessFeatureGroupTags: true,
              accessFeatureGroupNotifications: true,
              accessFeatureGroupLinks: true,
            },
            orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
          },
          accessFeatures: {
            where: {},
            include: {
              accessActions: {
                include: {
                  accessActionTags: true,
                  accessActionNotifications: true,
                  accessActionLinks: true,
                },
                orderBy: { displayOrder: 'asc' },
              },
              accessFeaturePlacements: true,
              accessFeatureTags: true,
              accessFeatureNotifications: true,
              accessFeatureLinks: true,
            },
            orderBy: { displayOrder: 'asc' },
          },
        },
      });

    if (!featureGroup) {
      return null;
    }

    return this.mapToDto(featureGroup);
  }

  /**
   * Get feature group hierarchy by ID
   */
  async getFeatureGroupByIdHierarchy(
    moduleId: number,
    featureGroupId: number,
  ): Promise<FeatureGroupHierarchyNode | null> {
    const featureGroup =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
        where: {
          id: featureGroupId,
          moduleId,
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupNotifications: true,
          accessFeatureGroupLinks: true,
          accessFeatures: {
            where: {},
            include: {
              accessActions: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  displayOrder: true,
                },
                orderBy: { displayOrder: 'asc' },
              },
            },
            orderBy: { displayOrder: 'asc' },
          },
        },
      });

    if (!featureGroup) {
      return null;
    }

    // Get all descendants
    const descendants =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findMany({
        where: {
          materializedPath: {
            contains: `/${featureGroupId}/`,
          },
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatures: {
            where: {},
            include: {
              accessActions: {
                orderBy: { displayOrder: 'asc' },
              },
            },
            orderBy: { displayOrder: 'asc' },
          },
        },
        orderBy: [{ level: 'asc' }, { displayOrder: 'asc' }],
      });

    // Build the hierarchy
    const allFeatureGroups = [featureGroup, ...descendants];
    const hierarchy = HierarchyBuilder.buildTree(
      allFeatureGroups.map((fg) => ({
        ...fg,
        placements: fg.accessFeatureGroupPlacements.map((p) => ({
          placement: p.placement,
        })),
        features: fg.accessFeatures.map((f) => ({
          ...f,
          actions: f.accessActions,
        })),
      })),
      (a, b) => a.displayOrder - b.displayOrder,
    );

    return hierarchy[0] as unknown as FeatureGroupHierarchyNode;
  }

  /**
   * Patch a feature group using JSON Patch
   */
  async patchFeatureGroup(
    featureGroupId: number,
    operations: jsonpatch.Operation[],
    updatedBy,
  ): Promise<FeatureGroupDto> {
    // Get current feature group
    const currentFeatureGroup =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
        where: {
          id: featureGroupId,
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupNotifications: true,
          accessFeatureGroupLinks: true,
        },
      });

    if (!currentFeatureGroup) {
      throw new NotFoundError('Feature group not found');
    }

    // Sanitize operations
    const sanitizedOperations = JsonPatchHelper.sanitizeOperations(operations);

    // Validate operations against restricted paths
    JsonPatchHelper.validateOperations(
      sanitizedOperations,
      JsonPatchHelper.AUDIT_RESTRICTED_PATHS,
    );

    // Convert to DTO for patching
    const currentDto = this.mapToDto(currentFeatureGroup as AccessFeatureGroupWithAllRelations);

    // Create a safe patchable object
    const allowedFields = [
      'name',
      'description',
      'displayOrder',
      'icon',
      'parentId',
      'displayLayoutType',
      'displayLayoutModel',
      'featureDisplayLayoutType',
      'featureDisplayLayoutModel',
      'actionDisplayLayoutType',
      'actionDisplayLayoutModel',
      'placements',
      'tags',
      'notifications',
      'links',
    ] as const;

    const patchTarget = {
      name: currentDto.name,
      description: currentDto.description,
      displayOrder: currentDto.displayOrder,
      icon: currentDto.icon,
      parentId: currentDto.parent?.id || null,
      displayLayoutType: currentDto.childrenDisplayConfig.layoutType,
      displayLayoutModel: currentDto.childrenDisplayConfig.cardConfig,
      featureDisplayLayoutType:
        currentDto.featureDisplayConfig
        .layoutType as FeatureDisplayLayoutType,
      actionDisplayLayoutType: currentDto.actionDisplayConfig
        .layoutType as ActionDisplayLayoutType,
      actionDisplayLayoutModel: currentDto.actionDisplayConfig.data,
      placements: currentDto.placements,
      tags: currentDto.tags,
      notifications: currentDto.notifications
        .map((n) => n.emails.map((email) => ({ type: n.type, email })))
        .flat(),
      links: currentDto.links,
    };

    // Apply patches
    const patchResult = jsonpatch.applyPatch(
      patchTarget,
      sanitizedOperations,
      true,
    );

    if (!patchResult.newDocument) {
      throw new CustomError(
        'JSON Patch test operation failed',
        HttpStatusCode.BadRequest,
      );
    }

    // Apply the patched data
    const updateData: UpdateFeatureGroupDto = {
      name: patchTarget.name,
      description: patchTarget.description,
      displayOrder: patchTarget.displayOrder,
      icon: patchTarget.icon || undefined,
      parentId: patchTarget.parentId || undefined,
      displayLayoutType: patchTarget.displayLayoutType || undefined,
      displayLayoutModel: patchTarget.displayLayoutModel || undefined,
      featureDisplayLayoutType:
        patchTarget.featureDisplayLayoutType || undefined,
      featureDisplayLayoutModel: undefined,
      actionDisplayLayoutType: patchTarget.actionDisplayLayoutType || undefined,
      actionDisplayLayoutModel:
        patchTarget.actionDisplayLayoutModel || undefined,
      placements: patchTarget.placements,
      tags: patchTarget.tags,
      notifications: patchTarget.notifications,
      links: patchTarget.links,
      updatedBy,
    };

    // Use existing update method
    return await this.updateFeatureGroup(
      currentFeatureGroup.moduleId,
      featureGroupId,
      updateData,
    );
  }

  /**
   * Delete a feature group (soft delete)
   */
  async deleteFeatureGroup(
    moduleId: number,
    featureGroupId: number,
  ): Promise<void> {
    const featureGroup =
      await this.featureGroupRepository.prisma.accessFeatureGroup.findFirst({
        where: {
          id: featureGroupId,
          moduleId,
        },
      });

    if (!featureGroup) {
      throw new NotFoundError('Feature group not found');
    }

    // Soft delete the feature group and its descendants
    await this.featureGroupRepository.prisma.$transaction(async (tx) => {
      // Update the feature group itself
      await tx.accessFeatureGroup.update({
        where: { id: featureGroupId },
        data: {
        },
      });

      // Update all descendants
      await tx.accessFeatureGroup.updateMany({
        where: {
          materializedPath: {
            contains: `/${featureGroupId}/`,
          },
        },
        data: {
        },
      });

      // Update parent's hasChildren if needed
      if (featureGroup.parentId) {
        const siblingCount = await tx.accessFeatureGroup.count({
          where: {
            parentId: featureGroup.parentId,
            id: { not: featureGroupId },
          },
        });

        if (siblingCount === 0) {
          await tx.accessFeatureGroup.update({
            where: { id: featureGroup.parentId },
            data: { hasChildren: false },
          });
        }
      }
    });
  }

  /**
   * Check for circular reference
   */
  private async checkCircularReference(
    featureGroupId: number,
    proposedParentId: number,
  ): Promise<boolean> {
    let currentId: number | null = proposedParentId;

    while (currentId) {
      if (currentId === featureGroupId) {
        return true;
      }

      const parent =
        await this.featureGroupRepository.prisma.accessFeatureGroup.findUnique({
          where: { id: currentId },
          select: { parentId: true },
        });

      currentId = parent?.parentId || null;
    }

    return false;
  }

  /**
   * Count nodes in hierarchy
   */
  private countNodesInHierarchy(nodes: AccessFeatureGroupWithAllRelations[]): number {
    let count = nodes.length;
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        count += this.countNodesInHierarchy(node.children as AccessFeatureGroupWithAllRelations[]);
      }
    }
    return count;
  }

  /**
   * Parse display model JSON and extract card config
   */
  private parseCardConfig(
    displayModel: unknown,
  ):
    | { allowSelectAll: boolean; expandable: boolean; defaultExpanded: boolean }
    | undefined {
    if (!displayModel) return undefined;

    try {
      const model =
        typeof displayModel === 'string'
          ? JSON.parse(displayModel)
          : displayModel;

      return {
        allowSelectAll:
          model.allowSelectAll !== undefined
            ? Boolean(model.allowSelectAll)
            : true,
        expandable:
          model.expandable !== undefined ? Boolean(model.expandable) : true,
        defaultExpanded:
          model.defaultExpanded !== undefined
            ? Boolean(model.defaultExpanded)
            : false,
      };
    } catch (error) {
      // If parsing fails, return default values
      return {
        allowSelectAll: true,
        expandable: true,
        defaultExpanded: false,
      };
    }
  }

  /**
   * Parse action display data
   */
  private parseActionDisplayData(
    displayModel: unknown,
  ):
    | Array<{
        name: string;
        description: string;
        helpText: string;
        key: string;
      }>
    | undefined {
    if (!displayModel) return undefined;

    try {
      const model =
        typeof displayModel === 'string'
          ? JSON.parse(displayModel)
          : displayModel;
      return model.data || undefined;
    } catch (error) {
      return undefined;
    }
  }

  /**
   * Map entity to DTO
   */
  public mapToDto(featureGroup: AccessFeatureGroupWithAllRelations): FeatureGroupDto {
    // Group notifications by type and collect emails
    const notificationGroups = new Map<string, string[]>();
    featureGroup.accessFeatureGroupNotifications?.forEach((n) => {
      if (!notificationGroups.has(n.type)) {
        notificationGroups.set(n.type, []);
      }
      notificationGroups.get(n.type)!.push(n.email);
    });

    return {
      type: featureGroup.type as FeatureGroupType,
      id: featureGroup.id,
      name: featureGroup.name,
      urn: featureGroup.urn,
      description: featureGroup.description,
      state: featureGroup.state as FeatureGroupState,
      displayOrder: featureGroup.displayOrder,
      icon: featureGroup.icon,
      path: featureGroup.path,
      parent: featureGroup.parentId ? { id: featureGroup.parentId } : null,
      children:
        featureGroup.children?.map((child) => this.mapToDto(child as AccessFeatureGroupWithAllRelations)) || [],
      features:
        featureGroup.accessFeatures?.map((f) =>
          this.featureService.mapToDto(f as AccessFeatureBasic),
        ) || [],
      childrenDisplayConfig: {
        layoutType: featureGroup.childrenDisplayLayoutType as DisplayLayoutType,
        ...(featureGroup.childrenDisplayLayoutType === 'CARD' && {
          cardConfig: this.parseCardConfig(
            featureGroup.childrenDisplayLayoutModel,
          ),
        }),
      },
      featureDisplayConfig: {
        layoutType:
          featureGroup.featureDisplayLayoutType as FeatureDisplayLayoutType,
      },
      actionDisplayConfig: {
        layoutType:
          featureGroup.actionDisplayLayoutType as ActionDisplayLayoutType,
        data: this.parseActionDisplayData(
          featureGroup.actionDisplayLayoutModel,
        ),
      },
      module: {
        id: featureGroup.moduleId,
      },
      placements:
        featureGroup.accessFeatureGroupPlacements?.map(
          (p) => p.placement as PlacementType,
        ) || [] as PlacementType[],
      tags:
        featureGroup.accessFeatureGroupTags?.map((t) => ({
          key: t.key,
          value: t.value,
        })) || [],
      notifications: Array.from(notificationGroups.entries()).map(
        ([type, emails]) => ({
          type,
          emails,
        }),
      ),
      changeLog: {
        createdBy: featureGroup.createdBy,
        createdDateTime: featureGroup.createdAt.toISOString(),
        updatedBy: featureGroup.updatedBy,
        updatedDateTime: featureGroup.updatedAt.toISOString(),
      },
      links:
        featureGroup.accessFeatureGroupLinks?.map((l) => ({
          rel: l.rel,
          href: l.href,
          method: l.method,
          contentType: l.contentType,
          authenticate: l.authenticate,
        })) || [],
    };
  }
}
