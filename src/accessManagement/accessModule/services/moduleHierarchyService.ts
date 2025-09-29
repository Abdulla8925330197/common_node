import { injectable, inject } from 'inversify';
import TYPES from '../../../dependencyManager/types';
import { AccessModuleRepository, ModuleWithPlacements } from '../repositories/accessModuleRepository';
import { FeatureGroupDto, FeatureGroupWithDetails } from '../../accessFeatureGroup/dto/accessFeatureGroup.dto';
import { PlacementType } from '../dto/accessModule.dto';
import { ActionDto, FeatureDto } from '../../accessFeature/dto/accessFeature.dto';
import { AccessFeatureGroupRepository } from '../../accessFeatureGroup/repositories/accessFeatureGroupRepository';
import { AccessFeatureService } from '../../accessFeature/service/accessFeatureService';
import { FeatureGroupService } from '../../accessFeatureGroup/services/accessFeatureGroupService';
import { HierarchyNode } from '../../utils/hierarchyBuilder';

export interface ModuleHierarchyResponse {
  modules: ModuleWithPlacements[];
  totalCount: number;
}

export interface ModuleWithFeatureGroups extends ModuleWithPlacements {
  featureGroups?: FeatureGroupDto[];
}

export interface CompleteHierarchyNode {
  id: number;
  type: 'module' | 'featureGroup' | 'feature';
  name: string;
  urn: string;
  state: string;
  displayOrder: number;
  placements?: PlacementType[];
  children?: CompleteHierarchyNode[];
  features?: CompleteFeatureNode[];
  actions?: ActionDto[];
}

export interface CompleteFeatureNode {
  id: number;
  type: 'feature';
  name: string;
  urn: string;
  state: string;
  displayOrder: number;
  placements?: PlacementType[];
  actions?: ActionDto[];
}

export interface FeatureGroupWithPlacements {
  placement: PlacementType;
}

export interface FeatureWithPlacements {
  placement: PlacementType;
}

@injectable()
export class ModuleHierarchyService {
  constructor(
    @inject(TYPES.ModuleRepository) private moduleRepo: AccessModuleRepository,
    @inject(TYPES.AccessFeatureGroupRepository) private featureGroupRepo: AccessFeatureGroupRepository,
    @inject(TYPES.AccessFeatureService) private featureService: AccessFeatureService,
    @inject(TYPES.AccessFeatureGroupService) private featureGroupService: FeatureGroupService
  ) {}

  /**
   * GET /api/v1/modules/hierarchy
   * Returns nested children across all modules with feature groups, features, and actions
   */
  async getModuleHierarchy(options: {
    placements?: PlacementType[];
  } = {}): Promise<ModuleHierarchyResponse> {
    // Get modules with placement filtering
    const moduleHierarchy: HierarchyNode<ModuleWithPlacements>[] = await this.moduleRepo.getModuleHierarchy({
      placements: options.placements,
      includeDeleted: false
    });

    // Enhance each module with its feature groups, features, and actions
    const enhancedHierarchy: HierarchyNode<ModuleWithPlacements>[] = await this.enhanceModulesWithFeatureGroups(
      moduleHierarchy,
      options.placements
    );

    // Flatten hierarchy nodes to remove data wrapper
    const flattenedModules = this.flattenHierarchyNodes(enhancedHierarchy);

    return {
      modules: flattenedModules,
      totalCount: this.countNodesInHierarchy(enhancedHierarchy)
    };
  }

  /**
   * GET /api/v1/modules/{moduleId}/hierarchy
   * Returns nested children for a specific Module ID with feature groups, features, and actions
   */
  async getModuleHierarchyById(
    moduleId: number,
    options: {
      placements?: PlacementType[];
    } = {}
  ): Promise<ModuleHierarchyResponse> {
    // Get module hierarchy with placement filtering
    const moduleHierarchy: HierarchyNode<ModuleWithPlacements>[] = await this.moduleRepo.getModuleHierarchy({
      moduleId,
      placements: options.placements,
      includeDeleted: false
    });

    // Enhance each module with its feature groups, features, and actions
    const enhancedHierarchy: HierarchyNode<ModuleWithPlacements>[] = await this.enhanceModulesWithFeatureGroups(
      moduleHierarchy,
      options.placements
    );

    // Flatten hierarchy nodes to remove data wrapper
    const flattenedModules = this.flattenHierarchyNodes(enhancedHierarchy);

    return {
      modules: flattenedModules,
      totalCount: this.countNodesInHierarchy(enhancedHierarchy)
    };
  }

  /**
   * Convert FeatureGroupWithDetails to the type expected by mapToDto
   */
  private convertFeatureGroupWithDetails(featureGroup: FeatureGroupWithDetails) {
    return {
      id: featureGroup.id,
      createdAt: new Date(),
      createdBy: 0,
      updatedAt: new Date(),
      updatedBy: 0,
      type: 'CUSTOM',
      name: featureGroup.name,
      urn: featureGroup.urn,
      description: '',
      state: featureGroup.state,
      displayOrder: 0,
      icon: null,
      path: null,
      moduleId: featureGroup.moduleId,
      parentId: featureGroup.parentId,
      level: featureGroup.level,
      materializedPath: featureGroup.materializedPath,
      hasChildren: featureGroup.hasChildren,
      childrenDisplayLayoutType: null,
      childrenDisplayLayoutModel: null,
      featureDisplayLayoutType: null,
      featureDisplayLayoutModel: null,
      actionDisplayLayoutType: null,
      actionDisplayLayoutModel: null,
      accessFeatures: featureGroup.features || [],
      accessFeatureGroupPlacements: featureGroup.placements.map(p => ({
        id: 0,
        placement: p.placement,
        createdAt: new Date(),
        createdBy: 0,
        updatedAt: new Date(),
        updatedBy: 0
      })),
      accessFeatureGroupTags: [],
      accessFeatureGroupNotifications: [],
      accessFeatureGroupLinks: []
    };
  }

  /**
   * GET /api/v1/modules/{moduleId}/featureGroups/hierarchy
   * Returns feature group hierarchy for a module
   */
  async getFeatureGroupHierarchy(
    moduleId: number,
    options: {
      placements?: PlacementType[];
      includeFeatures?: boolean;
    } = {}
  ): Promise<{ featureGroups: HierarchyNode<FeatureGroupDto>[]; totalCount: number }> {
    const hierarchy = await this.featureGroupRepo.getFeatureGroupHierarchy(
      moduleId,
      {
        placements: options.placements,
        includeDeleted: false,
        includeFeatures: options.includeFeatures
      }
    );

    // Recursively map FeatureGroupWithDetails to FeatureGroupDto in the hierarchy
    const mapHierarchyNodeToDto = (node: HierarchyNode<FeatureGroupWithDetails>): HierarchyNode<FeatureGroupDto> => ({
      data: this.featureGroupService.mapToDto(this.convertFeatureGroupWithDetails(node.data)),
      children: node.children ? node.children.map(child => mapHierarchyNodeToDto(child)) : []
    });
    const mappedHierarchy: HierarchyNode<FeatureGroupDto>[] = hierarchy.map((node) => mapHierarchyNodeToDto(node));

    return {
      featureGroups: mappedHierarchy,
      totalCount: this.countNodesInHierarchy(mappedHierarchy)
    };
  }

  /**
   * GET /api/v1/modules/{moduleId}/featureGroups/{featureGroupId}/hierarchy
   * Returns nested children for a specific feature group
   */
  async getFeatureGroupHierarchyById(
    moduleId: number,
    featureGroupId: number,
    options: {
      includeFeatures?: boolean;
    } = {}
  ): Promise<{ featureGroup: FeatureGroupDto | null; children: HierarchyNode<FeatureGroupDto>[]; totalCount: number }> {
    // Get the full hierarchy for the module
    const hierarchy = await this.featureGroupRepo.getFeatureGroupHierarchy(
      moduleId,
      {
        includeDeleted: false,
        includeFeatures: options.includeFeatures
      }
    );

    // Recursively map FeatureGroupWithDetails to FeatureGroupDto in the hierarchy
    const mapHierarchyNodeToDto2 = (node: HierarchyNode<FeatureGroupWithDetails>): HierarchyNode<FeatureGroupDto> => ({
      data: this.featureGroupService.mapToDto(this.convertFeatureGroupWithDetails(node.data)),
      children: node.children ? node.children.map(child => mapHierarchyNodeToDto2(child)) : []
    });
    const mappedHierarchy: HierarchyNode<FeatureGroupDto>[] = hierarchy.map((node) => mapHierarchyNodeToDto2(node));

    // Find the specific feature group node
    const targetNode = this.findNodeById(mappedHierarchy, featureGroupId) as HierarchyNode<FeatureGroupDto> | null;
    
    if (!targetNode) {
      return {
        featureGroup: null,
        children: [],
        totalCount: 0
      };
    }

    return {
      featureGroup: targetNode.data,
      children: targetNode.children,
      totalCount: this.countNodesInHierarchy([targetNode])
    };
  }

  /**
   * Build complete hierarchy with modules, feature groups, and features
   * This is useful for UI tree components
   */
  async getCompleteHierarchy(options: {
    moduleId?: number;
    placements?: PlacementType[];
  } = {}): Promise<CompleteHierarchyNode[]> {
    // Get modules
    const moduleHierarchy = await this.moduleRepo.getModuleHierarchy({
      moduleId: options.moduleId,
      placements: options.placements,
      includeDeleted: false
    });

    // Transform to complete hierarchy
    const completeHierarchy: CompleteHierarchyNode[] = [];

    for (const moduleNode of moduleHierarchy) {
      const module = moduleNode.data;
      
      // Get feature groups for this module
      const featureGroups = await this.featureGroupRepo.prisma.accessFeatureGroup.findMany({
        where: {
          moduleId: module.id,
          ...(options.placements && options.placements.length > 0 ? {
            accessFeatureGroupPlacements: {
              some: {
                placement: { in: options.placements }
              }
            }
          } : {})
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
        orderBy: [{ level: 'asc' }, { displayOrder: 'asc' }],
      });

      // Map feature groups using the service
      const mappedFeatureGroups: FeatureGroupDto[] = featureGroups.map(fg => 
        this.featureGroupService.mapToDto(fg)
      );

      // Build feature group hierarchy
      const featureGroupHierarchy = this.buildFeatureGroupHierarchy(mappedFeatureGroups);

      const moduleHierarchyNode: CompleteHierarchyNode = {
        id: module.id,
        type: 'module',
        name: module.name,
        urn: module.urn,
        state: module.state,
        displayOrder: module.displayOrder,
        placements: module.placements?.map((p: { placement: string }) => p.placement as PlacementType) || [],
        children: []
      };

      // Add feature groups as children
      const toHierarchyNode = (fg: FeatureGroupDto): HierarchyNode<FeatureGroupDto> => ({
        data: fg,
        children: fg.children ? fg.children.map(toHierarchyNode) : []
      });
      for (const fgNode of featureGroupHierarchy) {
        const fgNodeDto = toHierarchyNode(fgNode);
        const fgHierarchyNode = this.buildFeatureGroupNode(fgNodeDto);
        moduleHierarchyNode.children!.push(fgHierarchyNode);
      }

      // Add child modules
      if (moduleNode.children.length > 0) {
        const childModules = await this.getCompleteHierarchy({
          moduleId: module.id,
          placements: options.placements
        });
        moduleHierarchyNode.children!.push(...childModules);
      }

      completeHierarchy.push(moduleHierarchyNode);
    }

    return completeHierarchy;
  }

  /**
   * Build feature group node for complete hierarchy
   */
  private buildFeatureGroupNode(fgNode: HierarchyNode<FeatureGroupDto>): CompleteHierarchyNode {
    const fg = fgNode.data;
    
    const fgHierarchyNode: CompleteHierarchyNode = {
      id: fg.id,
      type: 'featureGroup',
      name: fg.name,
      urn: fg.urn,
      state: fg.state,
      displayOrder: fg.displayOrder,
      placements: fg.placements || [],
      children: [],
      features: []
    };

    // Add features
    if (fg.features) {
      fgHierarchyNode.features = fg.features.map((feature: FeatureDto) => ({
        id: feature.id,
        type: 'feature' as const,
        name: feature.name,
        urn: feature.urn,
        state: feature.state,
        displayOrder: feature.displayOrder,
        placements: feature.placements || [],
        actions: feature.supportedActions || []
      }));
    }

    // Add child feature groups
    if (fgNode.children.length > 0) {
      for (const childFg of fgNode.children) {
        fgHierarchyNode.children!.push(this.buildFeatureGroupNode(childFg));
      }
    }

    return fgHierarchyNode;
  }

  /**
   * Get modules optimized for placement filtering
   */
  async getModulesByPlacement(placements: PlacementType[]): Promise<ModuleHierarchyResponse> {
    if (!placements || placements.length === 0) {
      return this.getModuleHierarchy();
    }

    // Use optimized query for placement filtering
    const modules = await this.moduleRepo.getModulesByPlacement(placements);
    
    // Build hierarchy from flat list
    const hierarchy = this.buildHierarchyFromFlatList(modules as ModuleWithPlacements[]);

    return {
      modules: hierarchy,
      totalCount: modules.length
    };
  }

  /**
   * Helper: Count total nodes in hierarchy
   */
  private countNodesInHierarchy(nodes: Array<HierarchyNode<ModuleWithPlacements> | HierarchyNode<FeatureGroupDto>>): number {
    let count = 0;
    const traverse = (node: HierarchyNode<ModuleWithPlacements> | HierarchyNode<FeatureGroupDto>) => {
      count++;
      node.children.forEach(child => traverse(child));
    };
    nodes.forEach(node => traverse(node));
    return count;
  }

  /**
   * Helper: Find node by ID in hierarchy
   */
  private findNodeById(
    nodes: Array<HierarchyNode<ModuleWithPlacements> | HierarchyNode<FeatureGroupDto>>,
    id: number
  ): HierarchyNode<ModuleWithPlacements> | HierarchyNode<FeatureGroupDto> | null {
    for (const node of nodes) {
      if (node.data.id === id) {
        return node;
      }
      const found = this.findNodeById(node.children, id);
      if (found) {
        return found;
      }
    }
    return null;
  }

  /**
   * Helper: Build hierarchy from flat list
   */
  private buildHierarchyFromFlatList(items: ModuleWithPlacements[]): ModuleWithPlacements[] {
    const itemMap = new Map<number, ModuleWithPlacements & { children?: ModuleWithPlacements[] }>(items.map(item => [item.id, { ...item }]));
    const roots: (ModuleWithPlacements & { children?: ModuleWithPlacements[] })[] = [];

    items.forEach(item => {
      const id = item.id;
      const parentId = item.parentId;
      if (!parentId) {
        roots.push(itemMap.get(id)!);
      } else {
        const parent = itemMap.get(parentId);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(itemMap.get(id)!);
        } else {
          // Orphaned node - treat as root
          roots.push(itemMap.get(id)!);
        }
      }
    });

    return roots;
  }

  /**
   * Enhance module hierarchy with feature groups, features, and actions
   */
  private async enhanceModulesWithFeatureGroups(
    moduleHierarchy: HierarchyNode<ModuleWithPlacements>[],
    placements?: PlacementType[]
  ): Promise<HierarchyNode<ModuleWithPlacements>[]> {
    const enhancedModules: HierarchyNode<ModuleWithPlacements>[] = [];

    for (const moduleNode of moduleHierarchy) {
      const module = moduleNode.data;
      
      // Get feature groups for this module with full data
      const featureGroups = await this.featureGroupRepo.prisma.accessFeatureGroup.findMany({
        where: {
          moduleId: module.id,
          ...(placements && placements.length > 0 ? {
            accessFeatureGroupPlacements: {
              some: {
                placement: { in: placements }
              }
            }
          } : {})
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
            where: { },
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
        orderBy: [{ level: 'asc' }, { displayOrder: 'asc' }],
      });

      // Map feature groups using the service
      const mappedFeatureGroups: FeatureGroupDto[] = featureGroups.map(fg => 
        this.featureGroupService.mapToDto(fg)
      );

      // Build feature group hierarchy
      const featureGroupHierarchy = this.buildFeatureGroupHierarchy(mappedFeatureGroups);

      // Enhance the module node with feature groups
      const enhancedModule: HierarchyNode<ModuleWithPlacements> = {
        ...moduleNode,
        data: {
          ...module,
          featureGroups: featureGroupHierarchy
        } as ModuleWithFeatureGroups
      };

      // Recursively enhance child modules
      if (moduleNode.children && moduleNode.children.length > 0) {
        enhancedModule.children = await this.enhanceModulesWithFeatureGroups(
          moduleNode.children,
          placements
        );
      }

      enhancedModules.push(enhancedModule);
    }

    return enhancedModules;
  }

  /**
   * Build feature group hierarchy from flat list
   */
  private buildFeatureGroupHierarchy(featureGroups: FeatureGroupDto[]): FeatureGroupDto[] {
    const fgMap = new Map<number, FeatureGroupDto>();
    const roots: FeatureGroupDto[] = [];

    // First pass: create map
    featureGroups.forEach(fg => {
      fgMap.set(fg.id, fg);
    });

    // Second pass: build hierarchy
    featureGroups.forEach(fg => {
      if (fg.parent && fg.parent.id) {
        const parent = fgMap.get(fg.parent.id);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(fg);
        } else {
          // Parent not in current set, treat as root
          roots.push(fg);
        }
      } else {
        // No parent, it's a root
        roots.push(fg);
      }
    });

    return roots;
  }

  /**
   * Flatten hierarchy nodes to remove data wrapper
   * Transforms HierarchyNode<T> structure to plain objects
   */
  private flattenHierarchyNodes(nodes: HierarchyNode<ModuleWithPlacements>[]): ModuleWithPlacements[] {
    return nodes.map(node => {
      const flattened = {
        ...node.data,
        children: node.children ? this.flattenHierarchyNodes(node.children) : []
      };
      return flattened;
    });
  }
}