import { injectable, inject } from 'inversify';
import { PrismaClient, Prisma } from '@prisma/client';
import { PlacementType } from '../dto/accessModule.dto';
import { HierarchyBuilder, HierarchyNode } from '../../utils/hierarchyBuilder';
import { MESSAGES } from '../../../utils/message';
import TYPES from '../../../dependencyManager/types';
// import { HierarchyBuilder, HierarchyNode } from '../utils/hierarchyBuilder';
// import TYPES from '../../dependencyManager/types';
// import { PlacementType } from '../dto/module.dto';
// import { MESSAGES } from '../../utils/message';

// Add at the top, after other imports

export interface ModuleWithAllRelations {
  id: number;
  name: string;
  urn: string;
  state: string;
  parentId: number | null;
  level: number;
  materializedPath: string | null;
  hasChildren: boolean;
  type: string;
  description: string;
  displayOrder: number;
  icon: string | null;
  path: string | null;
  childrenDisplayLayoutType: string | null;
  childrenDisplayLayoutModel: string | null;
  featureGroupDisplayLayoutType: string | null;
  featureGroupDisplayLayoutModel: string | null;
  createdAt: Date;
  createdBy: number;
  updatedAt: Date;
  updatedBy: number;
  accessModulePlacements: { placement: PlacementType }[];
  accessModuleTags: { key: string; value: string }[];
  accessModuleNotifications: { type: string; email: string }[];
  accessModuleLinks: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }[];
  children: ModuleWithAllRelations[];
}

// Interface for raw query result
interface ModuleRawQueryResult {
  ID: number;
  Type: string;
  Name: string;
  URN: string;
  Description: string;
  State: string;
  DisplayOrder: number;
  Icon: string | null;
  Path: string | null;
  ParentID: number | null;
  Level: number;
  MaterializedPath: string | null;
  HasChildren: boolean;
  ChildrenDisplayLayoutType: string | null;
  ChildrenDisplayLayoutModel: string | null;
  FeatureGroupDisplayLayoutType: string | null;
  FeatureGroupDisplayLayoutModel: string | null;
  CreatedAt: Date;
  CreatedBy: number;
  UpdatedAt: Date;
  UpdatedBy: number;
  Placements: string | null;
}

// Interface for accessModule create input based on Prisma schema
interface AccessModuleCreateInput {
  type: string;
  name: string;
  urn: string;
  description: string;
  state: string;
  displayOrder: number;
  icon?: string | null;
  path?: string | null;
  parentId?: number | null;
  level?: number;
  materializedPath?: string | null;
  hasChildren?: boolean;
  childrenDisplayLayoutType?: string | null;
  childrenDisplayLayoutModel?: string | null;
  featureGroupDisplayLayoutType?: string | null;
  featureGroupDisplayLayoutModel?: string | null;
  createdAt?: Date;
  createdBy: number;
  updatedAt?: Date;
  updatedBy: number;
  parent?: {
    connect?: { id: number };
  };
  accessModulePlacements?: {
    create?: Array<{
      placement: string;
    }>;
  };
}

// Interface for accessModule where input based on Prisma schema
interface AccessModuleWhereInput {
  id?: number | { equals?: number; in?: number[]; notIn?: number[] };
  name?: string | { contains?: string; startsWith?: string; endsWith?: string };
  urn?: string | { contains?: string; startsWith?: string; endsWith?: string };
  state?: string | { in?: string[]; notIn?: string[] };
  parentId?: number | null | { equals?: number | null };
  level?: number | { gte?: number; lte?: number };
  materializedPath?: string | null | { contains?: string };
  hasChildren?: boolean;
  type?: string | { in?: string[]; notIn?: string[] };
  description?: string | { contains?: string };
  displayOrder?: number | { gte?: number; lte?: number };
  icon?: string | null;
  path?: string | null;
  childrenDisplayLayoutType?: string | null;
  childrenDisplayLayoutModel?: string | null;
  featureGroupDisplayLayoutType?: string | null;
  featureGroupDisplayLayoutModel?: string | null;
  createdAt?: Date | { gte?: Date; lte?: Date };
  createdBy?: number;
  updatedAt?: Date | { gte?: Date; lte?: Date };
  updatedBy?: number;
  accessModulePlacements?: {
    some?: {
      placement?: string | { in?: string[]; notIn?: string[] };
    };
  };
  OR?: AccessModuleWhereInput[];
  AND?: AccessModuleWhereInput[];
  NOT?: AccessModuleWhereInput | AccessModuleWhereInput[];
}

// Interface for accessModule include based on Prisma schema
interface AccessModuleInclude {
  accessModulePlacements?: boolean;
  accessModuleTags?: boolean;
  accessModuleNotifications?: boolean;
  accessModuleLinks?: boolean;
  children?: {
    include?: AccessModuleInclude;
    orderBy?: AccessModuleOrderByWithRelationInput[];
  };
}

// Interface for accessModule order by with relation input based on Prisma schema
interface AccessModuleOrderByWithRelationInput {
  id?: 'asc' | 'desc';
  name?: 'asc' | 'desc';
  urn?: 'asc' | 'desc';
  state?: 'asc' | 'desc';
  parentId?: 'asc' | 'desc';
  level?: 'asc' | 'desc';
  materializedPath?: 'asc' | 'desc';
  hasChildren?: 'asc' | 'desc';
  type?: 'asc' | 'desc';
  description?: 'asc' | 'desc';
  displayOrder?: 'asc' | 'desc';
  icon?: 'asc' | 'desc';
  path?: 'asc' | 'desc';
  childrenDisplayLayoutType?: 'asc' | 'desc';
  childrenDisplayLayoutModel?: 'asc' | 'desc';
  featureGroupDisplayLayoutType?: 'asc' | 'desc';
  featureGroupDisplayLayoutModel?: 'asc' | 'desc';
  createdAt?: 'asc' | 'desc';
  createdBy?: 'asc' | 'desc';
  updatedAt?: 'asc' | 'desc';
  updatedBy?: 'asc' | 'desc';
}

// Interface for accessModule update input based on Prisma schema
interface AccessModuleUpdateInput {
  type?: string;
  name?: string;
  urn?: string;
  description?: string;
  state?: string;
  displayOrder?: number;
  icon?: string | null;
  path?: string | null;
  parentId?: number | null;
  level?: number;
  materializedPath?: string | null;
  hasChildren?: boolean;
  childrenDisplayLayoutType?: string | null;
  childrenDisplayLayoutModel?: string | null;
  featureGroupDisplayLayoutType?: string | null;
  featureGroupDisplayLayoutModel?: string | null;
  updatedAt?: Date;
  updatedBy?: number;
  parent?: {
    connect?: { id: number } | null;
    disconnect?: boolean;
  };
  accessModulePlacements?: {
    create?: Array<{
      placement: string;
    }>;
    deleteMany?: {};
    updateMany?: Array<{
      where: { placement: string };
      data: { placement: string };
    }>;
  };
}

export interface ModuleWithPlacements {
  id: number;
  name: string;
  urn: string;
  state: string;
  parentId: number | null;
  level: number;
  materializedPath: string | null;
  hasChildren: boolean;
  placements: { placement: PlacementType }[];
  type: string;
  description: string;
  displayOrder: number;
  icon: string | null;
  path: string | null;
  childrenDisplayLayoutType: string | null;
  childrenDisplayLayoutModel: string | null;
  featureGroupDisplayLayoutType: string | null;
  featureGroupDisplayLayoutModel: string | null;
  createdAt: Date;
  createdBy: number;
  updatedAt: Date;
  updatedBy: number;
}

@injectable()
export class AccessModuleRepository {
  constructor(
    @inject(TYPES.PrismaClient) public prisma: PrismaClient
  ) {}

  /**
   * Get modules with hierarchy
   */
  async getModuleHierarchy(options: {
    moduleId?: number;
    placements?: string[];
    includeDeleted?: boolean;
  }): Promise<HierarchyNode<ModuleWithPlacements>[]> {
    const whereClause: AccessModuleWhereInput = {};

    if (options.moduleId) {
      // Get specific module and its descendants
      whereClause.OR = [
        { id: options.moduleId },
        { materializedPath: { contains: `/${options.moduleId}/` } }
      ];
    }

    if (options.placements && options.placements.length > 0) {
      whereClause.accessModulePlacements = {
        some: {
          placement: { in: options.placements }
        }
      };
    }

    const modules = await this.prisma.accessModule.findMany({
      where: whereClause,
      include: {
        accessModulePlacements: true,
        accessModuleTags: true,
        accessModuleLinks: true
      },
      orderBy: [
        { level: 'asc' },
        { displayOrder: 'asc' }
      ]
    });

    // Transform to include placements array
    const modulesWithPlacements: ModuleWithPlacements[] = modules.map(m => ({
      ...m,
      placements: m.accessModulePlacements.map((p: { placement: string }) => ({ placement: p.placement as PlacementType }))
    }));

    // Build hierarchy
    return HierarchyBuilder.buildTree(
      modulesWithPlacements,
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  /**
   * Get modules by placement with optimized query
   */
  async getModulesByPlacement(placements: string[]): Promise<ModuleWithPlacements[]> {
    // Use raw query for better performance with placement filtering
    const query = `
      WITH ModulesWithPlacements AS (
        SELECT DISTINCT 
          m.*,
          STRING_AGG(mp.Placement, ',') WITHIN GROUP (ORDER BY mp.Placement) as Placements
        FROM AccessModule m
        INNER JOIN AccessModulePlacement mp ON m.ID = mp.ModuleID
        WHERE mp.Placement IN (${placements.map((_, i) => `@p${i}`).join(',')})
      
        GROUP BY m.ID, m.Type, m.Name, m.URN, m.Description, m.State, 
                 m.DisplayOrder, m.Icon, m.Path, m.ParentID, m.Level,
                 m.MaterializedPath, m.HasChildren, m.ChildrenDisplayLayoutType,
                 m.ChildrenDisplayLayoutModel, m.FeatureGroupDisplayLayoutType,
                 m.FeatureGroupDisplayLayoutModel, m.CreatedAt, m.CreatedBy,
                 m.UpdatedAt, m.UpdatedBy
      )
      SELECT * FROM ModulesWithPlacements
      ORDER BY Level, DisplayOrder;
    `;

    const params = placements.reduce((acc, placement, index) => {
      acc[`p${index}`] = placement;
      return acc;
    }, {} as Record<string, string>);

    const result = await this.prisma.$queryRawUnsafe(query, ...Object.values(params)) as ModuleRawQueryResult[];
    return result.map(row => ({
      id: row.ID,
      type: row.Type,
      name: row.Name,
      urn: row.URN,
      description: row.Description,
      state: row.State,
      displayOrder: row.DisplayOrder,
      icon: row.Icon,
      path: row.Path,
      parentId: row.ParentID,
      level: row.Level,
      materializedPath: row.MaterializedPath,
      hasChildren: row.HasChildren,
      childrenDisplayLayoutType: row.ChildrenDisplayLayoutType,
      childrenDisplayLayoutModel: row.ChildrenDisplayLayoutModel,
      featureGroupDisplayLayoutType: row.FeatureGroupDisplayLayoutType,
      featureGroupDisplayLayoutModel: row.FeatureGroupDisplayLayoutModel,
      createdAt: row.CreatedAt,
      createdBy: row.CreatedBy,
      updatedAt: row.UpdatedAt,
      updatedBy: row.UpdatedBy,
      placements: row.Placements ? row.Placements.split(',').map((p: string) => ({ placement: p as PlacementType })) : []
    }));
  }

  /**
   * Create module with hierarchy management
   */
  async createModule(data: {
    type: string;
    name: string;
    urn: string;
    description: string;
    state: string;
    displayOrder: number;
    icon?: string | null;
    path?: string | null;
    parentId?: number | null;
    level?: number;
    materializedPath?: string | null;
    hasChildren?: boolean;
    childrenDisplayLayoutType?: string | null;
    childrenDisplayLayoutModel?: string | null;
    featureGroupDisplayLayoutType?: string | null;
    featureGroupDisplayLayoutModel?: string | null;
    createdAt?: Date;
    createdBy: number;
    updatedAt?: Date;
    updatedBy: number;
    parent?: {
      connect?: { id: number };
    };
    accessModulePlacements?: {
      create?: Array<{
        placement: string;
      }>;
    };
  }): Promise<ModuleWithPlacements> {
    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Calculate hierarchy fields
      let level = 0;
      let materializedPath = '';
      
      if (data.parent?.connect?.id) {
        const parent = await tx.accessModule.findUnique({
          where: { id: data.parent.connect.id }
        });
        
        if (parent) {
          level = parent.level + 1;
          materializedPath = `${parent.materializedPath || `/${parent.id}`}`;
          
          // Update parent's hasChildren
          await tx.accessModule.update({
            where: { id: parent.id },
            data: { hasChildren: true }
          });
        }
      }

      const { parent, accessModulePlacements, ...createData } = data;
      const module = await tx.accessModule.create({
        data: {
          ...createData,
          level: createData.level,
          materializedPath: createData.materializedPath
        } as unknown as {
          type: string;
          name: string;
          urn: string;
          description: string;
          state: string;
          displayOrder: number;
          icon?: string | null;
          path?: string | null;
          parentId?: number | null;
          level?: number;
          materializedPath?: string | null;
          hasChildren?: boolean;
          childrenDisplayLayoutType?: string | null;
          childrenDisplayLayoutModel?: string | null;
          featureGroupDisplayLayoutType?: string | null;
          featureGroupDisplayLayoutModel?: string | null;
          createdAt?: Date;
          createdBy: number;
          updatedAt?: Date;
          updatedBy: number;
        },
        include: {
          accessModulePlacements: true,
          accessModuleTags: true,
          accessModuleLinks: true
        }
      });

      // Update materialized path with the new ID
      const updatedModule = await tx.accessModule.update({
        where: { id: module.id },
        data: {
          materializedPath: materializedPath ? `${materializedPath}/${module.id}` : `/${module.id}`
        },
        include: {
          accessModulePlacements: true,
          accessModuleTags: true,
          accessModuleLinks: true
        }
      });

      return {
        ...updatedModule,
        placements: updatedModule.accessModulePlacements.map((p: { placement: string }) => ({ placement: p.placement as PlacementType }))
      } as ModuleWithPlacements;
    });
  }

  /**
   * Update module with hierarchy management
   */
  async updateModule(
    id: number,
    data: AccessModuleUpdateInput
  ): Promise<ModuleWithPlacements> {
    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const currentModule = await tx.accessModule.findUnique({
        where: { id }
      });

      if (!currentModule) {
        throw new Error(MESSAGES.ACCESS_MODULE_NOT_FOUND);
      }

      // Handle parent change
      if (data.parent?.connect?.id !== undefined) {
        const newParentId = data.parent.connect.id;
        
        if (newParentId !== currentModule.parentId) {
          // Moving to a new parent
          await this.handleModuleMove(tx, id, newParentId);
        }
      }

      // Update the module
      const { updatedBy, parentId, parent, accessModulePlacements, ...updateData } = data;
      const updatedModule = await tx.accessModule.update({
        where: { id },
        data: updateData as unknown as {
          type?: string;
          name?: string;
          urn?: string;
          description?: string;
          state?: string;
          displayOrder?: number;
          icon?: string | null;
          path?: string | null;
          level?: number;
          materializedPath?: string | null;
          hasChildren?: boolean;
          childrenDisplayLayoutType?: string | null;
          childrenDisplayLayoutModel?: string | null;
          featureGroupDisplayLayoutType?: string | null;
          featureGroupDisplayLayoutModel?: string | null;
          updatedAt?: Date;
        },
        include: {
          accessModulePlacements: true,
          accessModuleTags: true,
          accessModuleLinks: true
        }
      });

      return {
        ...updatedModule,
        placements: updatedModule.accessModulePlacements.map((p: { placement: string }) => ({ placement: p.placement as PlacementType }))
      } as ModuleWithPlacements;
    });
  }

  /**
   * Handle module move in hierarchy
   */
  private async handleModuleMove(
    tx: Prisma.TransactionClient,
    moduleId: number,
    newParentId: number | null
  ): Promise<void> {
    const module = await tx.accessModule.findUnique({
      where: { id: moduleId }
    });

    if (!module) return;

    // Update old parent's hasChildren if needed
    if (module.parentId) {
      const siblingCount = await tx.accessModule.count({
        where: {
          parentId: module.parentId,
          id: { not: moduleId },
        }
      });

      if (siblingCount === 0) {
        await tx.accessModule.update({
          where: { id: module.parentId },
          data: { hasChildren: false }
        });
      }
    }

    // Calculate new hierarchy values
    let newLevel = 0;
    let newPath = `/${moduleId}`;

    if (newParentId) {
      const newParent = await tx.accessModule.findUnique({
        where: { id: newParentId }
      });

      if (newParent) {
        newLevel = newParent.level + 1;
        newPath = `${newParent.materializedPath || `/${newParent.id}`}/${moduleId}`;

        // Update new parent's hasChildren
        await tx.accessModule.update({
          where: { id: newParentId },
          data: { hasChildren: true }
        });
      }
    }

    // Update module's hierarchy fields
    await tx.accessModule.update({
      where: { id: moduleId },
      data: {
        parentId: newParentId,
        level: newLevel,
        materializedPath: newPath
      }
    });

    // Update all descendants
    await this.updateDescendantPaths(tx, moduleId, newPath, newLevel);
  }

  /**
   * Update descendant paths after parent move
   */
  private async updateDescendantPaths(
    tx: Prisma.TransactionClient,
    moduleId: number,
    newParentPath: string,
    newParentLevel: number
  ): Promise<void> {
    const descendants = await tx.accessModule.findMany({
      where: {
        materializedPath: { contains: `/${moduleId}/` }
      }
    });

    for (const descendant of descendants) {
      const oldPath = descendant.materializedPath || '';
      const oldLevel = descendant.level;
      
      // Calculate relative path from moved module
      const relativePath = oldPath.substring(oldPath.indexOf(`/${moduleId}/`) + `/${moduleId}`.length);
      const newPath = newParentPath + relativePath;
      const levelDiff = newParentLevel + 1 - oldLevel;
      const newLevel = descendant.level + levelDiff;

      await tx.accessModule.update({
        where: { id: descendant.id },
        data: {
          materializedPath: newPath,
          level: newLevel
        }
      });
    }
  }

  /**
   * Find module by ID
   */
  async findById(id: number): Promise<ModuleWithAllRelations | null> {
    return await this.prisma.accessModule.findFirst({
      where: { id },
      include: {
        accessModulePlacements: true,
        accessModuleTags: true,
        accessModuleNotifications: true,
        accessModuleLinks: true,
        children: {
          include: {
            accessModulePlacements: true,
            accessModuleTags: true,
            accessModuleNotifications: true,
            accessModuleLinks: true,
          },
          orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        },
      },
    }) as ModuleWithAllRelations | null;
  }

  /**
   * Find module by URN
   */
  async findByUrn(urn: string): Promise<ModuleWithPlacements | null> {
    return await this.prisma.accessModule.findFirst({
      where: { urn},
    }) as ModuleWithPlacements | null;
  }

  /**
   * Find many modules with filters
   */
  async findMany(options: {
    where?: AccessModuleWhereInput;
    include?: AccessModuleInclude;
    orderBy?: AccessModuleOrderByWithRelationInput[];
  }): Promise<ModuleWithPlacements[]> {
    const modules = await this.prisma.accessModule.findMany({
      ...options,
      include: {
        ...options.include,
        accessModulePlacements: true
      }
    });
    return modules.map(module => ({
      ...module,
      placements: (module as { accessModulePlacements?: Array<{ placement: string }> }).accessModulePlacements?.map((p: { placement: string }) => ({ placement: p.placement as PlacementType })) || []
    })) as ModuleWithPlacements[];
  }

  /**
   * Get ancestors of a module
   */
  async getAncestors(moduleId: number): Promise<ModuleWithPlacements[]> {
    const module = await this.prisma.accessModule.findUnique({
      where: { id: moduleId },
    });

    if (!module || !module.materializedPath) {
      return [];
    }

    // Extract ancestor IDs from materialized path
    const pathParts = module.materializedPath.split('/').filter(Boolean);
    const ancestorIds = pathParts
      .slice(0, -1)
      .map((id) => parseInt(id, 10))
      .filter((id) => !isNaN(id));

    if (ancestorIds.length === 0) {
      return [];
    }

    const ancestors = await this.prisma.accessModule.findMany({
      where: {
        id: { in: ancestorIds },
      },
      include: {
        accessModulePlacements: true
      },
      orderBy: { level: 'asc' },
    });
    
    return ancestors.map(ancestor => ({
      ...ancestor,
      placements: (ancestor as { accessModulePlacements?: Array<{ placement: string }> }).accessModulePlacements?.map((p: { placement: string }) => ({ placement: p.placement as PlacementType })) || []
    })) as ModuleWithPlacements[];
  }

  /**
   * Delete module placements
   */
  async deletePlacements(moduleId: number): Promise<void> {
    await this.prisma.accessModulePlacement.deleteMany({
      where: { moduleId },
    });
  }

  /**
   * Delete module tags
   */
  async deleteTags(moduleId: number): Promise<void> {
    await this.prisma.accessModuleTag.deleteMany({
      where: { moduleId },
    });
  }

  /**
   * Delete module notifications
   */
  async deleteNotifications(moduleId: number): Promise<void> {
    await this.prisma.accessModuleNotification.deleteMany({
      where: { moduleId },
    });
  }

  /**
   * Delete module links
   */
  async deleteLinks(moduleId: number): Promise<void> {
    await this.prisma.accessModuleLink.deleteMany({
      where: { moduleId },
    });
  }

  /**
   * Soft delete module and its descendants
   */
  async deleteModule(id: number, deletedBy: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const module = await tx.accessModule.findUnique({
        where: { id }
      });

      if (!module) return;

      // Get all descendants
      const descendantIds = await tx.accessModule.findMany({
        where: {
          materializedPath: { contains: `/${id}/` }
        },
        select: { id: true }
      });

      const idsToDelete = [id, ...descendantIds.map(d => d.id)];

      // Soft delete module and all descendants
      await tx.accessModule.updateMany({
        where: { id: { in: idsToDelete } },
        data: {
        }
      });

      // Update parent's hasChildren if needed
      if (module.parentId) {
        const activeSiblingCount = await tx.accessModule.count({
          where: {
            parentId: module.parentId,
          }
        });

        if (activeSiblingCount === 0) {
          await tx.accessModule.update({
            where: { id: module.parentId },
            data: { hasChildren: false }
          });
        }
      }
    });
  }
}