import { PrismaClient } from '@prisma/client';
import { ModuleWithAllRelations } from '../accessModule/repositories/accessModuleRepository';
import { PlacementType } from '../accessModule/dto/accessModule.dto';

export interface HierarchyNode<T> {
  data: T;
  children: HierarchyNode<T>[];
}

export class HierarchyHelper {
  constructor(private prisma: PrismaClient) {}

  /**
   * Build module hierarchy tree
   */
  async buildModuleHierarchy(
    moduleId?: number,
    placements?: string[],
  ): Promise<HierarchyNode<ModuleWithAllRelations>[]> {
    // Get modules with placements filter
    const whereClause: Record<string, unknown> = {
      deletedAt: null,
    };

    if (moduleId) {
      whereClause.id = moduleId;
    }

    if (placements && placements.length > 0) {
      whereClause.accessModulePlacements = {
        some: {
          placement: {
            in: placements,
          },
        },
      };
    }

    const modules = await this.prisma.accessModule.findMany({
      where: whereClause,
      include: {
        accessModulePlacements: true,
        accessModuleTags: true,
        accessModuleLinks: true,
      },
    });

    // Transform to match ModuleWithAllRelations structure
    const transformedModules: ModuleWithAllRelations[] = modules.map(module => ({
      ...module,
      accessModulePlacements: module.accessModulePlacements.map(p => ({ placement: p.placement as PlacementType })),
      accessModuleNotifications: [],
      children: []
    }));

    // Build parent-child map
    const moduleMap = new Map(transformedModules.map((m) => [m.id, m]));
    const rootModules: ModuleWithAllRelations[] = [];
    const childrenMap = new Map<number, ModuleWithAllRelations[]>();

    transformedModules.forEach((module) => {
      if (!module.parentId) {
        rootModules.push(module);
      } else {
        const siblings = childrenMap.get(module.parentId) || [];
        siblings.push(module);
        childrenMap.set(module.parentId, siblings);
      }
    });

    // Recursive function to build tree
    const buildTree = (module: ModuleWithAllRelations): HierarchyNode<ModuleWithAllRelations> => {
      const children = childrenMap.get(module.id) || [];
      return {
        data: module,
        children: children
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((child) => buildTree(child)),
      };
    };

    return rootModules
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((module) => buildTree(module));
  }

  /**
   * Get complete hierarchy for a module including all descendants
   */
  async getModuleCompleteHierarchy(moduleId: number): Promise<Record<string, unknown>[]> {
    // Use raw query for recursive CTE
    const result = await this.prisma.$queryRaw`
      WITH ModuleHierarchy AS (
        SELECT 
          m.*,
          0 as Level,
          CAST(m.ID AS VARCHAR(MAX)) as HierarchyPath
        FROM AccessModule m
        WHERE m.ID = ${moduleId} AND m.DeletedAt IS NULL
        
        UNION ALL
        
        SELECT 
          m.*,
          h.Level + 1,
          h.HierarchyPath + '/' + CAST(m.ID AS VARCHAR(20))
        FROM AccessModule m
        INNER JOIN ModuleHierarchy h ON m.ParentID = h.ID
        WHERE m.DeletedAt IS NULL
      )
      SELECT * FROM ModuleHierarchy
      ORDER BY HierarchyPath;
    `;

    return result as Record<string, unknown>[];
  }

  /**
   * Flatten hierarchy for easy traversal
   */
  flattenHierarchy<T>(nodes: HierarchyNode<T>[]): T[] {
    const result: T[] = [];

    const traverse = (node: HierarchyNode<T>) => {
      result.push(node.data);
      node.children.forEach((child) => traverse(child));
    };

    nodes.forEach((node) => traverse(node));
    return result;
  }

  /**
   * Get ancestors of a module
   */
  async getModuleAncestors(moduleId: number): Promise<Record<string, unknown>[]> {
    const result = await this.prisma.$queryRaw`
      WITH ModuleAncestors AS (
        SELECT 
          m.*,
          0 as Level
        FROM AccessModule m
        WHERE m.ID = ${moduleId}
        
        UNION ALL
        
        SELECT 
          p.*,
          a.Level + 1
        FROM AccessModule p
        INNER JOIN ModuleAncestors a ON p.ID = a.ParentID
      )
      SELECT * FROM ModuleAncestors
      WHERE Level > 0
      ORDER BY Level DESC;
    `;

    return result as Record<string, unknown>[];
  }
}
