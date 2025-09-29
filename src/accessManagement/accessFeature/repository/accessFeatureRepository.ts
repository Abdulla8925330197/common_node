import { injectable, inject } from 'inversify';
import { PrismaClient, Prisma } from '@prisma/client';
import TYPES from '../../../dependencyManager/types';

type AccessFeatureWithGroup = Prisma.accessFeatureGetPayload< {
  include: {
    accessFeaturePlacements: true,
    accessFeatureTags: true,
    accessFeatureNotifications: true,
    accessFeatureLinks: true,
    accessActions: {
      include: {
        accessActionTags: true,
        accessActionNotifications: true,
        accessActionLinks: true,
      },
      orderBy: { displayOrder: 'asc' },
    },
    featureGroup: {
      select: {
        id: true,
        name: true,
        moduleId: true,
        module: {
          select: {
            id: true,
            name: true,
            urn: true,
          },
        },
      },
    },
  },
}>;

export type AccessFeatureBasic = Prisma.accessFeatureGetPayload<{
  include: {
    accessFeaturePlacements: true,
    accessFeatureTags: true,
    accessFeatureNotifications: true,
    accessFeatureLinks: true,
    accessActions: {
      include: {
        accessActionTags: true,
        accessActionNotifications: true,
        accessActionLinks: true,
      },
      orderBy: { displayOrder: 'asc' },
    },
  },
}>;

export type AccessActionWithAllRelations = Prisma.accessActionGetPayload<{
  include: {
    accessActionTags: true,
    accessActionNotifications: true,
    accessActionLinks: true,
  },
}>;

@injectable()
export class AccessFeatureRepository {
  constructor(
    @inject(TYPES.PrismaClient) public prisma: PrismaClient
  ) {}


  /**
   * Create a feature with actions
   */
  async createFeature(
    data: Prisma.accessFeatureCreateInput
  ): Promise<AccessFeatureBasic> {
    return await this.prisma.accessFeature.create({
      data,
      include: {
        accessFeaturePlacements: true,
        accessFeatureTags: true,
        accessFeatureNotifications: true,
        accessFeatureLinks: true,
        accessActions: {
          include: {
            accessActionTags: true,
            accessActionNotifications: true,
            accessActionLinks: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });
  }

  /**
   * Update a feature with actions
   */
  async updateFeature(
    id: number,
    data: Prisma.accessFeatureUpdateInput,
    actionOperations?: {
      create?: Prisma.accessActionCreateInput[];
      update?: Array<{ id: number; data: Prisma.accessActionUpdateInput }>;
      delete?: number[];
    }
  ): Promise<AccessFeatureBasic> {
    return await this.prisma.$transaction(async (tx) => {
      // Handle action operations
      if (actionOperations) {
        // Delete actions
        if (actionOperations.delete && actionOperations.delete.length > 0) {
          await tx.accessAction.deleteMany({
            where: {
              id: { in: actionOperations.delete },
              featureId: id,
            },
          });
        }

        // Update existing actions
        if (actionOperations.update && actionOperations.update.length > 0) {
          for (const updateOp of actionOperations.update) {
            await tx.accessAction.update({
              where: {
                id: updateOp.id,
                featureId: id,
              },
              data: updateOp.data,
            });
          }
        }

        // Create new actions
        if (actionOperations.create && actionOperations.create.length > 0) {
          for (const createData of actionOperations.create) {
            const { feature, ...actionData } = createData as any;
            await tx.accessAction.create({
              data: {
                ...actionData,
                featureId: id,
              },
            });
          }
        }
      }

      // Update the feature
      const updatedFeature = await tx.accessFeature.update({
        where: { id },
        data,
        include: {
          accessFeaturePlacements: true,
          accessFeatureTags: true,
          accessFeatureNotifications: true,
          accessFeatureLinks: true,
          accessActions: {
            where: {},
            include: {
              accessActionTags: true,
              accessActionNotifications: true,
              accessActionLinks: true,
            },
            orderBy: { displayOrder: 'asc' },
          },
        },
      });

      // Update hasActions flag
      const actionCount: number = await tx.accessAction.count({
        where: {
          featureId: id,
        },
      });

      // Update hasActions count if the field exists (skip for now)

      return updatedFeature;
    });
  }

  /**
   * Get features by feature group IDs and placements
   */
  async getFeaturesByGroupsAndPlacements(
    featureGroupIds: number[],
    placements?: string[],
    offset = 0,
    limit = 10
  ): Promise<[AccessFeatureWithGroup[], number]> {
    const whereClause: Prisma.accessFeatureWhereInput = {
      featureGroupId: { in: featureGroupIds },
    };

    if (placements && placements.length > 0) {
      whereClause.accessFeaturePlacements = {
        some: {
          placement: { in: placements },
        },
      };
    }

    const [features, totalCount] = await Promise.all([
      this.prisma.accessFeature.findMany({
      where: whereClause,
      include: {
        accessFeaturePlacements: true,
        accessFeatureTags: true,
        accessFeatureNotifications: true,
        accessFeatureLinks: true,
        accessActions: {
          include: {
            accessActionTags: true,
            accessActionNotifications: true,
            accessActionLinks: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
        featureGroup: {
          select: {
            id: true,
            name: true,
            moduleId: true,
            module: {
              select: {
                id: true,
                name: true,
                urn: true,
              },
            },
          },
        },
      },
      orderBy: [
        { featureGroupId: 'asc' },
        { displayOrder: 'asc' },
      ],
    skip: offset,
        take: limit,
      }),
      this.prisma.accessFeature.count({ where: whereClause }),
    ]);

    return [features, totalCount];
  }

  /**
   * Get a single feature with actions
   */
  async getFeatureById(featureId: number): Promise<AccessFeatureWithGroup | null> {
    // Defensive check to ensure featureId is a valid number
    if (!featureId || typeof featureId !== 'number' || isNaN(featureId)) {
      return null;
    }

    return await this.prisma.accessFeature.findFirst({
      where: { id: featureId },
      include: {
        accessFeaturePlacements: true,
        accessFeatureTags: true,
        accessFeatureNotifications: true,
        accessFeatureLinks: true,
        accessActions: {
          include: {
            accessActionTags: true,
            accessActionNotifications: true,
            accessActionLinks: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
        featureGroup: {
          select: {
            id: true,
            name: true,
            moduleId: true,
            module: {
              select: {
                id: true,
                name: true,
                urn: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Get features by feature group ID
   */
  async getFeaturesByFeatureGroup(
    featureGroupId: number,
    options: {
      placements?: string[];
      state?: string;
      includeDeleted?: boolean;
      offset?: number;
      limit?: number;
    }
  ): Promise<[AccessFeatureBasic[], number]> {
    const whereClause: Prisma.accessFeatureWhereInput = {
      featureGroupId,
      state: options.state,
    };

    if (options.placements && options.placements.length > 0) {
      whereClause.accessFeaturePlacements = {
        some: {
          placement: { in: options.placements },
        },
      };
    }

    const offset: number = options.offset || 0;
    const limit: number = options.limit || 10;

    const [features, totalCount] = await Promise.all([
      this.prisma.accessFeature.findMany({
      where: whereClause,
      include: {
        accessFeaturePlacements: true,
        accessFeatureTags: true,
        accessFeatureNotifications: true,
        accessFeatureLinks: true,
        accessActions: {
          include: {
            accessActionTags: true,
            accessActionNotifications: true,
            accessActionLinks: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    skip: offset,
        take: limit,
      }),
      this.prisma.accessFeature.count({ where: whereClause }),
    ]);

    return [features, totalCount];
  }

  /**
   * Get a specific feature within a feature group
   */
  async getFeatureByFeatureGroup(
    featureGroupId: number,
    featureId: number
  ): Promise<AccessFeatureWithGroup | null> {
    // Defensive check to ensure both IDs are valid numbers
    if (!featureGroupId || typeof featureGroupId !== 'number' || isNaN(featureGroupId) ||
        !featureId || typeof featureId !== 'number' || isNaN(featureId)) {
      return null;
    }

    return await this.prisma.accessFeature.findFirst({
      where: {
        id: featureId,
        featureGroupId,
      },
      include: {
        accessFeaturePlacements: true,
        accessFeatureTags: true,
        accessFeatureNotifications: true,
        accessFeatureLinks: true,
        accessActions: {
          include: {
            accessActionTags: true,
            accessActionNotifications: true,
            accessActionLinks: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
        featureGroup: {
          select: {
            id: true,
            name: true,
            moduleId: true,
            module: {
              select: {
                id: true,
                name: true,
                urn: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Check if URN exists
   */
  async isUrnExists(urn: string, excludeId?: number): Promise<boolean> {
    const where: Prisma.accessFeatureWhereInput = {
      urn,
    };

    if (excludeId) {
      where.id = { not: excludeId };
    }

    const count: number = await this.prisma.accessFeature.count({ where });
    return count > 0;
  }

  /**
   * Delete a feature (soft delete)
   */
  async deleteFeature(
    featureId: number,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Soft delete the feature
      await tx.accessFeature.update({
        where: { id: featureId },
        data: {
        },
      });

      // Delete all actions
      await tx.accessAction.deleteMany({
        where: { featureId },
      });
    });
  }
}