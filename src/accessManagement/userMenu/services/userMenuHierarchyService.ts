import { injectable, inject } from 'inversify';
// import TYPES from '../../dependencyManager/types';
// import { AccessPermissionRepository } from '../repositories/accessPermissionRepository';
// import { NotFoundError } from '../../error/notFoundError';
import { UserMenuHierarchyDto, MenuModuleDto, MenuFeatureGroupDto, MenuFeatureDto } from '../dto/userMenu.dto';
import { PrismaClient } from '@prisma/client';
import { AccessPermissionRepository } from '../../accessPermission/repositories/accessPermissionRepository';
import TYPES from '../../../dependencyManager/types';
import { NotFoundError } from '../../../error/notFoundError';

@injectable()
export class UserMenuHierarchyService {
  constructor(
    @inject(TYPES.PrismaClient) private prisma: PrismaClient,
    @inject(TYPES.AccessPermissionRepository) private permissionRepository: AccessPermissionRepository
  ) {}

  /**
   * Get menu hierarchy for a user based on their roles and permissions
   * Uses bottom-up approach: permissions -> features -> featureGroups -> modules
   */
  async getUserMenuHierarchy(userId: number): Promise<UserMenuHierarchyDto> {
    // Check if user exists
    const user = await this.prisma.profile.findUnique({
      where: { id: userId },
      include: {
        profileAccessRoles: {
          include: {
            role: {
              include: {
                accessPermissionRoles: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Collect all permission IDs from user's roles
    const permissionIds = new Set<number>();
    
    for (const roleAssignment of user.profileAccessRoles) {
      const role = roleAssignment.role;
      
      // Collect from direct permissions
      for (const permRole of role.accessPermissionRoles) {
        permissionIds.add(permRole.permission.id);
      }
    }

    // Get all permissions with full nested data
    const permissions = await Promise.all(
      Array.from(permissionIds).map(id => 
        this.permissionRepository.getPermissionById(id)
      )
    );

    // Filter out null permissions
    const validPermissions = permissions.filter(p => p !== null);

    // Build the unified hierarchy from all permissions
    const modules = await this.buildUnifiedHierarchy(validPermissions);

    return modules;
  }

  /**
   * Build unified hierarchy from multiple permissions (bottom-up approach)
   */
  private async buildUnifiedHierarchy(permissions: any[]): Promise<MenuModuleDto[]> {
    // Maps to track unique entities and merge duplicate features
    const moduleMap = new Map<number, MenuModuleDto>();
    const featureGroupMap = new Map<number, MenuFeatureGroupDto>();
    const featureActionsMap = new Map<number, Map<number, any>>(); // featureId -> Map<actionId, action>
    
    // Track which feature groups we need to process
    const featureGroupsToProcess = new Set<number>();
    const moduleIdsWithFeatures = new Set<number>();
    
    // Process each permission to identify feature groups and modules
    for (const permission of permissions) {
      for (const pf of permission.accessPermissionFeatures || []) {
        if (!pf.feature?.featureGroup?.module) continue;
        
        const feature = pf.feature;
        const featureGroup = feature.featureGroup;
        const module = featureGroup.module;
        
        // Track feature groups and modules that have features
        featureGroupsToProcess.add(featureGroup.id);
        moduleIdsWithFeatures.add(module.id);
        
        // Collect actions for this feature
        if (!featureActionsMap.has(feature.id)) {
          featureActionsMap.set(feature.id, new Map());
        }
        const actionMap = featureActionsMap.get(feature.id)!;
        
        // Add actions from this permission
        for (const action of pf.actions || []) {
          if (action.action && !actionMap.has(action.action.id)) {
            actionMap.set(action.action.id, action.action);
          }
        }
      }
    }
    
    // Fetch all feature groups that need to be included in the hierarchy
    const allFeatureGroups = await this.fetchFeatureGroupHierarchy(featureGroupsToProcess, moduleIdsWithFeatures);
    
    // Process feature groups and build the hierarchy
    for (const featureGroup of allFeatureGroups) {
      const module = featureGroup.module;
      
      // Create or update feature group
      if (!featureGroupMap.has(featureGroup.id)) {
        featureGroupMap.set(featureGroup.id, {
          id: featureGroup.id,
          type: featureGroup.type,
          name: featureGroup.name,
          urn: featureGroup.urn,
          description: featureGroup.description,
          state: featureGroup.state,
          displayOrder: featureGroup.displayOrder,
          icon: featureGroup.icon,
          path: featureGroup.path,
          parent: featureGroup.parentId ? { id: featureGroup.parentId } : {},
          children: [],
          features: [],
          childrenDisplayConfig: {
            layoutType: featureGroup.childrenDisplayLayoutType || null,
          },
          featureDisplayConfig: {
            layoutType: featureGroup.featureDisplayLayoutType || null,
          },
          actionDisplayConfig: {
            layoutType: featureGroup.actionDisplayLayoutType || null,
          },
          module: {
            id: module.id,
          },
          placements: [],
          tags: [],
          notifications: [],
          changeLog: {
            createdBy: featureGroup.createdBy || 1,
            createdDateTime: featureGroup.createdAt?.toISOString() || new Date().toISOString(),
            updatedBy: featureGroup.updatedBy || 1,
            updatedDateTime: featureGroup.updatedAt?.toISOString() || new Date().toISOString(),
            deletedBy: featureGroup.deletedBy || null,
            deletedDateTime: featureGroup.deletedAt?.toISOString() || null,
          },
          links: [],
        });
      }
      
      // Create or update module
      if (!moduleMap.has(module.id)) {
        moduleMap.set(module.id, {
          id: module.id,
          type: module.type,
          name: module.name,
          urn: module.urn,
          description: module.description,
          state: module.state,
          displayOrder: module.displayOrder,
          icon: module.icon,
          path: module.path,
          children: [],
          featureGroups: [],
          childrenDisplayConfig: {
            layoutType: module.childrenDisplayLayoutType || null,
          },
          featureGroupDisplayConfig: {
            layoutType: module.featureGroupDisplayLayoutType || null,
          },
          featureDisplayConfig: {
            layoutType: 'LIST',
          },
          actionDisplayConfig: {
            layoutType: 'STACK',
          },
          module: {
            id: module.id,
          },
          placements: [],
          tags: [],
          notifications: [],
          changeLog: {
            createdBy: module.createdBy || 1,
            createdDateTime: module.createdAt?.toISOString() || new Date().toISOString(),
            updatedBy: module.updatedBy || 1,
            updatedDateTime: module.updatedAt?.toISOString() || new Date().toISOString(),
            deletedBy: module.deletedBy || null,
            deletedDateTime: module.deletedAt?.toISOString() || null,
          },
          links: [],
        });
      }
    }

    // Build features with merged actions
    const featureMap = new Map<number, MenuFeatureDto>();
    
    for (const [featureId, actionMap] of featureActionsMap) {
      // Find the feature in any permission
      let featureData: any = null;
      for (const permission of permissions) {
        const pf = permission.accessPermissionFeatures?.find((pf: any) => pf.feature?.id === featureId);
        if (pf?.feature) {
          featureData = pf.feature;
          break;
        }
      }
      
      if (!featureData) continue;
      
      // Build actions array from the merged action map
      const actions = Array.from(actionMap.values()).map(action => ({
        id: action.id,
        type: action.type,
        name: action.name,
        description: action.description,
        urn: action.urn,
        property: action.property,
        value: action.value ? JSON.parse(action.value) : null,
        state: action.state,
        permissionKey: action.permissionKey,
        path: action.path,
        displayOrder: action.displayOrder,
        required: action.required,
        dependencies: [],
        conflicts: [],
        tags: [],
        notifications: [],
        changeLog: {
          createdBy: action.createdBy || 1,
          createdDateTime: action.createdAt?.toISOString() || new Date().toISOString(),
          updatedBy: action.updatedBy || 1,
          updatedDateTime: action.updatedAt?.toISOString() || new Date().toISOString(),
          deletedBy: action.deletedBy || null,
          deletedDateTime: action.deletedAt?.toISOString() || null,
        },
        links: [],
      }));
      
      const featureDto: MenuFeatureDto = {
        id: featureData.id,
        type: featureData.type,
        name: featureData.name,
        urn: featureData.urn,
        description: featureData.description,
        state: featureData.state,
        displayOrder: featureData.displayOrder,
        permissionKey: featureData.permissionKey,
        icon: featureData.icon,
        path: featureData.path,
        required: featureData.required,
        supportedActions: actions,
        actionDisplayConfig: {
          layoutType: featureData.actionDisplayLayoutType || 'ACTION_ONLY',
        },
        featureGroup: {
          id: featureData.featureGroupId || featureData.featureGroup?.id,
        },
        placements: [],
        tags: [],
        notifications: [],
        changeLog: {
          createdBy: featureData.createdBy || 1,
          createdDateTime: featureData.createdAt?.toISOString() || new Date().toISOString(),
          updatedBy: featureData.updatedBy || 1,
          updatedDateTime: featureData.updatedAt?.toISOString() || new Date().toISOString(),
          deletedBy: featureData.deletedBy || null,
          deletedDateTime: featureData.deletedAt?.toISOString() || null,
        },
        links: [],
      };
      
      featureMap.set(featureId, featureDto);
    }
    
    // Add features to feature groups
    for (const [featureId, feature] of featureMap) {
      const fgId = feature.featureGroup.id;
      if (featureGroupMap.has(fgId)) {
        const fg = featureGroupMap.get(fgId)!;
        fg.features.push(feature);
      }
    }
    
    // Build feature group hierarchy
    for (const [fgId, fg] of featureGroupMap) {
      // Find children
      for (const [childId, childFg] of featureGroupMap) {
        if ((childFg.parent as any).id === fgId) {
          fg.children.push(childFg);
        }
      }
      // Sort children by displayOrder
      fg.children.sort((a, b) => a.displayOrder - b.displayOrder);
    }
    
    // Add only root-level feature groups to modules
    for (const [fgId, fg] of featureGroupMap) {
      const moduleId = (fg as any).module.id;
      const parentId = (fg.parent as any).id;
      
      // Only add to module if it's a root-level feature group (parentId is null/undefined)
      if (moduleMap.has(moduleId) && !parentId) {
        const module = moduleMap.get(moduleId)!;
        module.featureGroups.push(fg);
      }
    }
    
    // Sort features and feature groups by displayOrder
    for (const module of moduleMap.values()) {
      module.featureGroups.sort((a, b) => a.displayOrder - b.displayOrder);
      for (const fg of module.featureGroups) {
        fg.features.sort((a, b) => a.displayOrder - b.displayOrder);
        for (const feature of fg.features) {
          feature.supportedActions.sort((a, b) => a.displayOrder - b.displayOrder);
        }
      }
    }
    
    // Build complete module hierarchy including parent modules
    return await this.buildCompleteModuleHierarchy(moduleMap);
  }

  /**
   * Fetch all feature groups that need to be included in the hierarchy
   * This includes the feature groups that have features, and all their ancestors
   */
  private async fetchFeatureGroupHierarchy(
    featureGroupIds: Set<number>,
    moduleIds: Set<number>
  ): Promise<any[]> {
    if (featureGroupIds.size === 0) {
      return [];
    }
    
    // Get all feature groups including their ancestors
    const allRequiredFeatureGroups = new Set<number>(featureGroupIds);
    
    // First, fetch the feature groups we know about
    const initialFeatureGroups = await this.prisma.accessFeatureGroup.findMany({
      where: {
        id: { in: Array.from(featureGroupIds) },
      },
      include: {
        module: true,
      },
    });
    
    // Collect all parent IDs to fetch the complete hierarchy
    const parentIds = new Set<number>();
    for (const fg of initialFeatureGroups) {
      let currentParentId = fg.parentId;
      while (currentParentId) {
        parentIds.add(currentParentId);
        // We'll need to fetch these parents to continue up the chain
        const parent = await this.prisma.accessFeatureGroup.findUnique({
          where: { id: currentParentId },
          select: { parentId: true },
        });
        currentParentId = parent?.parentId || null;
      }
    }
    
    // Also fetch all root-level feature groups for the modules that have features
    const rootFeatureGroups = await this.prisma.accessFeatureGroup.findMany({
      where: {
        moduleId: { in: Array.from(moduleIds) },
        parentId: null,
      },
      include: {
        module: true,
      },
    });
    
    // Combine all feature groups
    const allFeatureGroupIds = new Set([
      ...featureGroupIds,
      ...parentIds,
      ...rootFeatureGroups.map(fg => fg.id),
    ]);
    
    // Fetch all feature groups at once
    const allFeatureGroups = await this.prisma.accessFeatureGroup.findMany({
      where: {
        id: { in: Array.from(allFeatureGroupIds) },
      },
      include: {
        module: true,
      },
      orderBy: {
        displayOrder: 'asc',
      },
    });
    
    return allFeatureGroups;
  }

  /**
   * Build complete module hierarchy including parent modules
   */
  private async buildCompleteModuleHierarchy(
    moduleMap: Map<number, MenuModuleDto>
  ): Promise<MenuModuleDto[]> {
    // Get all modules to find parent relationships
    const moduleIds = Array.from(moduleMap.keys());
    const allModules = await this.prisma.accessModule.findMany({
      where: {
      },
      orderBy: {
        displayOrder: 'asc',
      },
    });

    // Build a map of all modules for easy lookup
    const allModulesMap = new Map<number, any>();
    allModules.forEach(m => allModulesMap.set(m.id, m));

    // Find all ancestor modules that need to be included
    const requiredModuleIds = new Set<number>(moduleIds);
    
    // For each module that contains permitted features, find all its ancestors
    for (const moduleId of moduleIds) {
      let currentId: number | null = moduleId;
      while (currentId !== null) {
        requiredModuleIds.add(currentId);
        const currentModule = allModulesMap.get(currentId);
        currentId = currentModule?.parentId || null;
      }
    }

    // Build module DTOs for all required modules
    const completeModuleMap = new Map<number, MenuModuleDto>();
    
    for (const moduleId of requiredModuleIds) {
      if (!completeModuleMap.has(moduleId)) {
        const module = allModulesMap.get(moduleId);
        if (!module) continue;

        // Check if this module already has permitted content
        const existingModule = moduleMap.get(moduleId);
        
        if (existingModule) {
          // Use the existing module with its feature groups
          completeModuleMap.set(moduleId, existingModule);
        } else {
          // Create a new module DTO without feature groups (just for hierarchy)
          completeModuleMap.set(moduleId, {
            id: module.id,
            type: module.type,
            name: module.name,
            urn: module.urn,
            description: module.description,
            state: module.state,
            displayOrder: module.displayOrder,
            icon: module.icon,
            path: module.path,
            children: [],
            featureGroups: [],
            childrenDisplayConfig: {
              layoutType: module.childrenDisplayLayoutType || null,
            },
            featureGroupDisplayConfig: {
              layoutType: module.featureGroupDisplayLayoutType || null,
            },
            featureDisplayConfig: {
              layoutType: 'LIST',
            },
            actionDisplayConfig: {
              layoutType: 'STACK',
            },
            module: {
              id: module.id,
            },
            placements: [],
            tags: [],
            notifications: [],
            changeLog: {
              createdBy: module.createdBy || 1,
              createdDateTime: module.createdAt?.toISOString() || new Date().toISOString(),
              updatedBy: module.updatedBy || 1,
              updatedDateTime: module.updatedAt?.toISOString() || new Date().toISOString(),
              deletedBy: module.deletedBy || null,
              deletedDateTime: module.deletedAt?.toISOString() || null,
            },
            links: [],
          });
        }
      }
    }

    // Build parent-child relationships
    for (const [moduleId, moduleDto] of completeModuleMap) {
      const moduleData = allModulesMap.get(moduleId);
      if (!moduleData) continue;

      // Find children
      for (const [childId, childDto] of completeModuleMap) {
        const childData = allModulesMap.get(childId);
        if (childData?.parentId === moduleId) {
          moduleDto.children.push(childDto);
        }
      }

      // Sort children by displayOrder
      moduleDto.children.sort((a, b) => a.displayOrder - b.displayOrder);
    }

    // Return only root modules (those without parents in our set)
    const rootModules: MenuModuleDto[] = [];
    for (const [moduleId, moduleDto] of completeModuleMap) {
      const moduleData = allModulesMap.get(moduleId);
      if (!moduleData?.parentId || !completeModuleMap.has(moduleData.parentId)) {
        rootModules.push(moduleDto);
      }
    }

    // Sort root modules by displayOrder
    return rootModules.sort((a, b) => a.displayOrder - b.displayOrder);
  }
}