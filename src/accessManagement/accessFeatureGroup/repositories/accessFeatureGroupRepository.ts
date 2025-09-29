import { injectable, inject } from 'inversify';
import { PrismaClient, Prisma } from '@prisma/client';
import { HierarchyBuilder, HierarchyNode } from '../../utils/hierarchyBuilder';
import TYPES from '../../../dependencyManager/types';
import { MESSAGES } from '../../../utils/message';
import { FeatureGroupWithDetails } from '../dto/accessFeatureGroup.dto';

type AccessFeatureGroupWithAll = Prisma.accessFeatureGroupGetPayload<{
  include: {
    accessFeatureGroupPlacements: true,
    accessFeatureGroupTags: true,
    accessFeatureGroupLinks: true,
    accessFeatures: true,
  },
}>;

@injectable()
export class AccessFeatureGroupRepository {
  constructor(@inject(TYPES.PrismaClient) public prisma: PrismaClient) {}

  /**
   * Get feature group hierarchy for a module
   */
  async getFeatureGroupHierarchy(
    moduleId: number,
    options: {
      placements?: string[];
      includeDeleted?: boolean;
      includeFeatures?: boolean;
    } = {},
  ): Promise<HierarchyNode<FeatureGroupWithDetails>[]> {
    const whereClause: Prisma.accessFeatureGroupWhereInput = {
      moduleId,
    };

    if (options.placements && options.placements.length > 0) {
      whereClause.accessFeatureGroupPlacements = {
        some: {
          placement: { in: options.placements },
        },
      };
    }

    const includeClause: Prisma.accessFeatureGroupInclude = {
      accessFeatureGroupPlacements: true,
      accessFeatureGroupTags: true,
      accessFeatureGroupLinks: true,
    };

    if (options.includeFeatures) {
      includeClause.accessFeatures = {
        where: {},
        include: {
          accessActions: true,
          accessFeaturePlacements: true,
        },
        orderBy: { displayOrder: 'asc' },
      };
    }

    const featureGroups: AccessFeatureGroupWithAll[] = await this.prisma.accessFeatureGroup.findMany({
      where: whereClause,
      include: includeClause,
      orderBy: [{ level: 'asc' }, { displayOrder: 'asc' }],
    });

    // Transform to include placements array
    const featureGroupsWithDetails: FeatureGroupWithDetails[] =
      featureGroups.map((fg) => ({
        ...fg,
        placements: fg.accessFeatureGroupPlacements.map((p) => ({
          placement: p.placement,
        })),
        features: fg.accessFeatures || [],
      }));

    // Build hierarchy
    return HierarchyBuilder.buildTree(
      featureGroupsWithDetails,
      (a, b) => a.displayOrder - b.displayOrder,
    );
  }

  /**
   * Get feature groups by module IDs and placements
   */
  async getFeatureGroupsByModulesAndPlacements(
    moduleIds: number[],
    placements?: string[],
    offset = 0,
    limit = 10
  ): Promise<[AccessFeatureGroupWithAll[], number]> {
    const whereClause: Prisma.accessFeatureGroupWhereInput = {
      moduleId: { in: moduleIds },
    };

    if (placements && placements.length > 0) {
      whereClause.accessFeatureGroupPlacements = {
        some: {
          placement: { in: placements },
        },
      };
    }

    const [featureGroups, totalCount] = await Promise.all([
      this.prisma.accessFeatureGroup.findMany({
      where: whereClause,
      include: {
        accessFeatureGroupPlacements: true,
        accessFeatureGroupTags: true,
        accessFeatureGroupLinks: true,
        accessFeatures: true,
      },
      orderBy: [{ moduleId: 'asc' }, { level: 'asc' }, { displayOrder: 'asc' }],
        skip: offset,
        take: limit,
      }),
      this.prisma.accessFeatureGroup.count({ where: whereClause }),
    ]);

    return [featureGroups, totalCount];
  }

  /**
   * Create feature group with hierarchy management
   */
  async createFeatureGroup(
    data: Prisma.accessFeatureGroupCreateInput,
  ): Promise<AccessFeatureGroupWithAll> {
    return await this.prisma.$transaction(async (tx) => {
      // Calculate hierarchy fields
      let level = 0;
      let materializedPath = '';

      if (data.parent?.connect?.id) {
        const parent = await tx.accessFeatureGroup.findUnique({
          where: { id: data.parent.connect.id },
        });

        if (parent) {
          level = parent.level + 1;
          materializedPath = parent.materializedPath || `/${parent.id}`;

          // Update parent's hasChildren
          await tx.accessFeatureGroup.update({
            where: { id: parent.id },
            data: { hasChildren: true },
          });
        }
      }

      // Create the feature group
      const featureGroup = await tx.accessFeatureGroup.create({
        data: {
          ...data,
          level,
          materializedPath: materializedPath ? materializedPath : undefined,
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupLinks: true,
          accessFeatures: true,
        },
      });

      // Update materialized path with the new ID
      const updatedFeatureGroup = await tx.accessFeatureGroup.update({
        where: { id: featureGroup.id },
        data: {
          materializedPath: materializedPath
            ? `${materializedPath}/${featureGroup.id}`
            : `/${featureGroup.id}`,
        },
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupLinks: true,
          accessFeatures: true,
        },
      });

      return updatedFeatureGroup;
    });
  }

  /**
   * Update feature group with hierarchy management
   */
  async updateFeatureGroup(
    id: number,
    data: Prisma.accessFeatureGroupUpdateInput,
  ): Promise<AccessFeatureGroupWithAll> {
    return await this.prisma.$transaction(async (tx) => {
      const currentFeatureGroup = await tx.accessFeatureGroup.findUnique({
        where: { id },
      });

      if (!currentFeatureGroup) {
        throw new Error(MESSAGES.FEATURE_GROUP_NOT_FOUND);
      }

      // Handle parent change
      if (data.parent?.connect?.id !== undefined) {
        const newParentId = data.parent.connect.id;

        if (newParentId !== currentFeatureGroup.parentId) {
          // Validate new parent is in same module
          const newParent = await tx.accessFeatureGroup.findUnique({
            where: { id: newParentId },
          });

          if (
            newParent &&
            newParent.moduleId !== currentFeatureGroup.moduleId
          ) {
            throw new Error(MESSAGES.FEATURE_GROUP_CANNOT_MOVE_MODULE);
          }

          await this.handleFeatureGroupMove(tx, id, newParentId);
        }
      }

      // Update the feature group
      const updatedFeatureGroup = await tx.accessFeatureGroup.update({
        where: { id },
        data,
        include: {
          accessFeatureGroupPlacements: true,
          accessFeatureGroupTags: true,
          accessFeatureGroupLinks: true,
          accessFeatures: true,
        },
      });

      return updatedFeatureGroup;
    });
  }

  /**
   * Handle feature group move in hierarchy
   */
  private async handleFeatureGroupMove(
    tx: Prisma.TransactionClient,
    featureGroupId: number,
    newParentId: number | null,
  ): Promise<void> {
    const featureGroup = await tx.accessFeatureGroup.findUnique({
      where: { id: featureGroupId },
    });

    if (!featureGroup) return;

    // Update old parent's hasChildren if needed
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

    // Calculate new hierarchy values
    let newLevel = 0;
    let newPath = `/${featureGroupId}`;

    if (newParentId) {
      const newParent = await tx.accessFeatureGroup.findUnique({
        where: { id: newParentId },
      });

      if (newParent) {
        newLevel = newParent.level + 1;
        newPath = `${newParent.materializedPath || `/${newParent.id}`}/${featureGroupId}`;

        // Update new parent's hasChildren
        await tx.accessFeatureGroup.update({
          where: { id: newParentId },
          data: { hasChildren: true },
        });
      }
    }

    // Update feature group's hierarchy fields
    await tx.accessFeatureGroup.update({
      where: { id: featureGroupId },
      data: {
        parentId: newParentId,
        level: newLevel,
        materializedPath: newPath,
      },
    });

    // Update all descendants
    await this.updateDescendantPaths(tx, featureGroupId, newPath, newLevel);
  }

  /**
   * Update descendant paths after parent move
   */
  private async updateDescendantPaths(
    tx: Prisma.TransactionClient,
    featureGroupId: number,
    newParentPath: string,
    newParentLevel: number,
  ): Promise<void> {
    const descendants = await tx.accessFeatureGroup.findMany({
      where: {
        materializedPath: { contains: `/${featureGroupId}/` },
      },
    });

    for (const descendant of descendants) {
      const oldPath = descendant.materializedPath || '';
      const oldLevel = descendant.level;

      // Calculate relative path from moved feature group
      const relativePath = oldPath.substring(
        oldPath.indexOf(`/${featureGroupId}/`) + `/${featureGroupId}`.length,
      );
      const newPath = newParentPath + relativePath;
      const levelDiff = newParentLevel + 1 - oldLevel;
      const newLevel = descendant.level + levelDiff;

      await tx.accessFeatureGroup.update({
        where: { id: descendant.id },
        data: {
          materializedPath: newPath,
          level: newLevel,
        },
      });
    }
  }

  /**
   * Get feature groups with features for specific IDs
   */
  async getFeatureGroupsWithFeatures(
    featureGroupIds: number[],
    placements?: string[],
  ): Promise<AccessFeatureGroupWithAll[]> {
    const whereClause: Prisma.accessFeatureGroupWhereInput = {
      id: { in: featureGroupIds },
    };

    if (placements && placements.length > 0) {
      whereClause.accessFeatureGroupPlacements = {
        some: {
          placement: { in: placements },
        },
      };
    }

    return await this.prisma.accessFeatureGroup.findMany({
      where: whereClause,
      include: {
        accessFeatureGroupPlacements: true,
        accessFeatureGroupTags: true,
        accessFeatureGroupLinks: true,
        accessFeatures: {
          where: {},
          include: {
            accessActions: {
              orderBy: { displayOrder: 'asc' },
            },
            accessFeaturePlacements: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });
  }
}
