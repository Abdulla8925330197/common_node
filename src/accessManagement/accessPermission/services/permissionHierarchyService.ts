import { injectable, inject } from 'inversify';
import { AccessPermissionRepository } from '../repositories/accessPermissionRepository';
import { PrismaClient } from '@prisma/client';
import { PermissionService } from './permissionService';
import { PermissionHierarchyDto, PermissionModuleDto, PermissionFeatureGroupDto, PermissionFeatureDto } from '../dto/permissionHierarchy.dto';
import TYPES from '../../../dependencyManager/types';
import { ModuleService } from '../../accessModule/services/accessModuleService';
import { FeatureGroupService } from '../../accessFeatureGroup/services/accessFeatureGroupService';
import { AccessFeatureService } from '../../accessFeature/service/accessFeatureService';
import { NotFoundError } from '../../../error/notFoundError';
import { PermissionDto } from '../dto/permission.dto';
import { FeatureDto, FeatureListResponseDto } from 'src/accessManagement/accessFeature/dto/accessFeature.dto';
import { FeatureGroupDto, FeatureGroupListResponseDto } from 'src/accessManagement/accessFeatureGroup/dto/accessFeatureGroup.dto';
import { ModuleListResponseDto } from 'src/accessManagement/accessModule/dto/accessModule.dto';

@injectable()
export class PermissionHierarchyService {
  constructor(
    @inject(TYPES.PrismaClient) private prisma: PrismaClient,
    @inject(TYPES.AccessPermissionRepository)
    private permissionRepository: AccessPermissionRepository,
    @inject(TYPES.ModuleService)
    private moduleService: ModuleService,
    @inject(TYPES.AccessFeatureGroupService)
    private featureGroupService: FeatureGroupService,
    @inject(TYPES.AccessFeatureService)
    private featureService: AccessFeatureService,
    @inject(TYPES.AccessPermissionService)
    private permissionService: PermissionService,
  ) {}

  /**
   * Get permission hierarchy with all nested relationships
   * Builds hierarchy bottom-up: features -> featureGroups -> modules
   */
  async getPermissionHierarchy(permissionId: number): Promise<PermissionHierarchyDto> {
    // Get the permission with all its relationships
    const permission = await this.permissionRepository.getPermissionById(permissionId);
    
    if (!permission) {
      throw new NotFoundError('Permission not found');
    }


    // Get the base permission DTO
    const permissionDto: PermissionDto = this.permissionService.mapToDto(permission);

    // Build the module hierarchy from permission features
    const modules: PermissionModuleDto[] = await this.buildHierarchyFromPermissionFeatures(permission);

    // Get client information (if permission has client associations)
    const clients = await this.getPermissionClients(permissionId);

    // Build the hierarchy response
    const hierarchy: PermissionHierarchyDto = {
      id: permissionDto.id,
      type: permissionDto.type,
      name: permissionDto.name,
      description: permissionDto.description,
      state: permissionDto.state,
      startDateTime: permissionDto.startDateTime,
      endDateTime: permissionDto.endDateTime,
      roles: permissionDto.roles,
      permissionGroups: permissionDto.permissionGroups,
      clients,
      modules,
      tags: permissionDto.tags,
      notifications: permissionDto.notifications,
      changeLog: permissionDto.changeLog,
      links: permissionDto.links,
    };

    return hierarchy;
  }

  /**
   * Build hierarchy from permission features (bottom-up approach)
   */
  private async buildHierarchyFromPermissionFeatures(permission: any): Promise<PermissionModuleDto[]> {
    // Simple approach: build directly from permission data
    const moduleMap: Map<number, PermissionModuleDto> = new Map<number, PermissionModuleDto>();
    const featureGroupMap: Map<number, PermissionFeatureGroupDto> = new Map<number, PermissionFeatureGroupDto>();
    
    // Process each permission feature
    for (const pf of permission.accessPermissionFeatures || []) {
      if (!pf.feature?.featureGroup?.module) continue;
      
      const feature = pf.feature;
      const featureGroup = feature.featureGroup;
      const module = featureGroup.module;
      
      // Build feature DTO
      const featureDto: PermissionFeatureDto = {
        id: feature.id,
        type: feature.type,
        name: feature.name,
        urn: feature.urn,
        description: feature.description,
        state: feature.state,
        displayOrder: feature.displayOrder,
        permissionKey: feature.permissionKey,
        icon: feature.icon,
        path: feature.path,
        required: feature.required,
        supportedActions: pf.actions?.map((a: any) => ({
          id: a.action.id,
          type: a.action.type,
          name: a.action.name,
          description: a.action.description,
          urn: a.action.urn,
          property: a.action.property,
          value: a.action.value ? JSON.parse(a.action.value) : null,
          state: a.action.state,
          permissionKey: a.action.permissionKey,
          path: a.action.path,
          displayOrder: a.action.displayOrder,
          required: a.action.required,
          dependencies: [],
          conflicts: [],
          tags: [],
          notifications: [],
          changeLog: {
            createdBy: a.action.createdBy || 1,
            createdDateTime: a.action.createdAt?.toISOString() || new Date().toISOString(),
            updatedBy: a.action.updatedBy || 1,
            updatedDateTime: a.action.updatedAt?.toISOString() || new Date().toISOString(),
            deletedBy: a.action.deletedBy || null,
            deletedDateTime: a.action.deletedAt?.toISOString() || null,
          },
          links: [],
        })) || [],
        actions: pf.actions?.map((a: any) => ({
          id: a.action.id,
          type: a.action.type,
          name: a.action.name,
          description: a.action.description,
          urn: a.action.urn,
          property: a.action.property,
          value: a.action.value ? JSON.parse(a.action.value) : null,
          state: a.action.state,
          permissionKey: a.action.permissionKey,
          path: a.action.path,
          displayOrder: a.action.displayOrder,
          required: a.action.required,
          dependencies: [],
          conflicts: [],
          tags: [],
          notifications: [],
          changeLog: {
            createdBy: a.action.createdBy || 1,
            createdDateTime: a.action.createdAt?.toISOString() || new Date().toISOString(),
            updatedBy: a.action.updatedBy || 1,
            updatedDateTime: a.action.updatedAt?.toISOString() || new Date().toISOString(),
            deletedBy: a.action.deletedBy || null,
            deletedDateTime: a.action.deletedAt?.toISOString() || null,
          },
          links: [],
        })) || [],
        actionDisplayConfig: {
          layoutType: feature.actionDisplayLayoutType || 'ACTION_ONLY',
        },
        featureGroup: {
          id: featureGroup.id,
        },
        placements: [],
        tags: [],
        notifications: [],
        changeLog: {
          createdBy: feature.createdBy || 1,
          createdDateTime: feature.createdAt?.toISOString() || new Date().toISOString(),
          updatedBy: feature.updatedBy || 1,
          updatedDateTime: feature.updatedAt?.toISOString() || new Date().toISOString(),
        },
        links: [],
      };
      
      // Get or create feature group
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
          parent: featureGroup.parentId ? { id: featureGroup.parentId } : null,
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
            id: featureGroup.module.id,
          },
          placements: [],
          tags: [],
          notifications: [],
          changeLog: {
            createdBy: featureGroup.createdBy || 1,
            createdDateTime: featureGroup.createdAt?.toISOString() || new Date().toISOString(),
            updatedBy: featureGroup.updatedBy || 1,
            updatedDateTime: featureGroup.updatedAt?.toISOString() || new Date().toISOString(),
          },
          links: [],
        });
      }
      
      // Add feature to feature group
      const fgDto: PermissionFeatureGroupDto = featureGroupMap.get(featureGroup.id)!;
      fgDto.features.push(featureDto);
      
      // Get or create module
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
          placements: [],
          tags: [],
          notifications: [],
          changeLog: {
            createdBy: module.createdBy || 1,
            createdDateTime: module.createdAt?.toISOString() || new Date().toISOString(),
            updatedBy: module.updatedBy || 1,
            updatedDateTime: module.updatedAt?.toISOString() || new Date().toISOString(),
          },
          links: [],
        });
      }
    }
    
    // Add feature groups to modules
    for (const [fgId, fgDto] of featureGroupMap) {
      const moduleId = fgDto.module.id;
      if (moduleMap.has(moduleId)) {
        const moduleDto = moduleMap.get(moduleId)!;
        if (!moduleDto.featureGroups) {
          moduleDto.featureGroups = [];
        }
        moduleDto.featureGroups.push(fgDto);
      }
    }
    
    // Now we need to build the complete hierarchy including parent modules
    return await this.buildCompleteModuleHierarchy(moduleMap, featureGroupMap);
  }

  /**
   * Assemble the final hierarchy structure
   */
  private assembleHierarchy(
    allModulesMap: Map<number, any>,
    allFeatureGroupsMap: Map<number, any>,
    permittedFeatures: Map<number, { feature: any; actions: any[] }>,
    permittedModules: Map<number, any>,
    permittedFeatureGroups: Map<number, any>,
    permission: any
  ): PermissionModuleDto[] {
    // Build module hierarchy
    const rootModules: PermissionModuleDto[] = [];
    const processedModules: Set<number> = new Set<number>();

    // Find all root modules that contain permitted content
    for (const [moduleId, module] of permittedModules) {
      const rootModuleId = this.findRootModuleId(moduleId, allModulesMap);
      
      if (!processedModules.has(rootModuleId)) {
        processedModules.add(rootModuleId);
        const rootModule = allModulesMap.get(rootModuleId);
        
        if (rootModule) {
          const moduleHierarchy = this.buildModuleNode(
            rootModule,
            allModulesMap,
            allFeatureGroupsMap,
            permittedFeatures,
            permittedModules,
            permittedFeatureGroups,
            permission
          );
          
          if (moduleHierarchy) {
            rootModules.push(moduleHierarchy);
          }
        }
      }
    }

    return rootModules;
  }

  /**
   * Build a module node with its children and feature groups
   */
  private buildModuleNode(
    module: any,
    allModulesMap: Map<number, any>,
    allFeatureGroupsMap: Map<number, any>,
    permittedFeatures: Map<number, { feature: any; actions: any[] }>,
    permittedModules: Map<number, any>,
    permittedFeatureGroups: Map<number, any>,
    permission: any
  ): PermissionModuleDto | null {
    // Check if this module or its descendants have permitted content
    if (!this.moduleContainsPermittedContent(module.id, allModulesMap, permittedModules, permittedFeatureGroups)) {
      return null;
    }

    // Build feature groups for this module
    const featureGroups: PermissionFeatureGroupDto[] = [];
    
    // Get all feature groups for this module
    for (const [fgId, fg] of allFeatureGroupsMap) {
      if (fg.moduleId === module.id && this.featureGroupContainsPermittedContent(fgId, allFeatureGroupsMap, permittedFeatureGroups, permittedFeatures)) {
        const fgNode = this.buildFeatureGroupNode(
          fg,
          allFeatureGroupsMap,
          permittedFeatures,
          permission
        );
        
        if (fgNode) {
          featureGroups.push(fgNode);
        }
      }
    }

    // Build child modules
    const children: PermissionModuleDto[] = [];
    if (module.children) {
      for (const childRef of module.children) {
        const childModule = allModulesMap.get(childRef.id);
        if (childModule) {
          const childNode = this.buildModuleNode(
            childModule,
            allModulesMap,
            allFeatureGroupsMap,
            permittedFeatures,
            permittedModules,
            permittedFeatureGroups,
            permission
          );
          
          if (childNode) {
            children.push(childNode);
          }
        }
      }
    }

    return {
      ...module,
      children,
      featureGroups,
    };
  }

  /**
   * Build a feature group node with its features
   */
  private buildFeatureGroupNode(
    featureGroup: any,
    allFeatureGroupsMap: Map<number, any>,
    permittedFeatures: Map<number, { feature: any; actions: any[] }>,
    permission: any
  ): PermissionFeatureGroupDto | null {
    // Build features for this feature group
    const features: PermissionFeatureDto[] = [];
    
    for (const [featureId, featureData] of permittedFeatures) {
      // Check both featureGroupId and featureGroup.id (depending on how data is structured)
      const featureGroupId = featureData.feature.featureGroupId || featureData.feature.featureGroup?.id;
      
      if (featureGroupId === featureGroup.id) {
        const featureNode: PermissionFeatureDto = {
          ...featureData.feature,
          supportedActions: featureData.actions,
          actions: featureData.actions,
        };
        features.push(featureNode);
      }
    }

    // Build child feature groups
    const children: PermissionFeatureGroupDto[] = [];
    if (featureGroup.children) {
      for (const childRef of featureGroup.children) {
        const childFg = allFeatureGroupsMap.get(childRef.id);
        if (childFg && this.featureGroupContainsPermittedContent(childFg.id, allFeatureGroupsMap, new Map(), permittedFeatures)) {
          const childNode = this.buildFeatureGroupNode(
            childFg,
            allFeatureGroupsMap,
            permittedFeatures,
            permission
          );
          
          if (childNode) {
            children.push(childNode);
          }
        }
      }
    }

    // Only return if there are features or children
    if (features.length > 0 || children.length > 0) {
      return {
        ...featureGroup,
        children,
        features,
      };
    }

    return null;
  }

  /**
   * Find the root module ID for a given module
   */
  private findRootModuleId(moduleId: number, modulesMap: Map<number, any>): number {
    const module = modulesMap.get(moduleId);
    if (!module || !module.parentId) {
      return moduleId;
    }
    return this.findRootModuleId(module.parentId, modulesMap);
  }

  /**
   * Check if a module contains permitted content
   */
  private moduleContainsPermittedContent(
    moduleId: number,
    allModulesMap: Map<number, any>,
    permittedModules: Map<number, any>,
    permittedFeatureGroups: Map<number, any>
  ): boolean {
    // Direct check
    if (permittedModules.has(moduleId)) {
      return true;
    }

    // Check children
    const module = allModulesMap.get(moduleId);
    if (module?.children) {
      for (const childRef of module.children) {
        if (this.moduleContainsPermittedContent(childRef.id, allModulesMap, permittedModules, permittedFeatureGroups)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check if a feature group contains permitted content
   */
  private featureGroupContainsPermittedContent(
    fgId: number,
    allFeatureGroupsMap: Map<number, any>,
    permittedFeatureGroups: Map<number, any>,
    permittedFeatures: Map<number, { feature: any; actions: any[] }>
  ): boolean {
    // Check if any permitted feature belongs to this feature group
    for (const [featureId, featureData] of permittedFeatures) {
      const featureGroupId = featureData.feature.featureGroupId || featureData.feature.featureGroup?.id;
      if (featureGroupId === fgId) {
        return true;
      }
    }

    // Check children
    const fg = allFeatureGroupsMap.get(fgId);
    if (fg?.children) {
      for (const childRef of fg.children) {
        if (this.featureGroupContainsPermittedContent(childRef.id, allFeatureGroupsMap, permittedFeatureGroups, permittedFeatures)) {
          return true;
        }
      }
    }

    return false;
  }



  /**
   * Build feature list with only permitted actions
   */
  private async buildFeatureList(
    featureGroupId: number,
    featureIds: number[],
    permission: any
  ): Promise<PermissionFeatureDto[]> {
    const features: PermissionFeatureDto[] = [];
    
    // Filter out invalid feature IDs
    const validFeatureIds: number[] = featureIds.filter(id => 
      id && typeof id === 'number' && !isNaN(id)
    );
    
    if (validFeatureIds.length === 0) {
      return features;
    }
    
    // Get all features for this feature group
    const featuresResponse: FeatureListResponseDto = await this.featureService.getFeaturesByFeatureGroup(featureGroupId, {});
    const allFeatures: FeatureDto[] = featuresResponse.data;
    
    for (const feature of allFeatures) {
      if (!validFeatureIds.includes(feature.id)) continue;

      // Get only the actions that are in the permission
      const permittedActions = this.getPermittedActions(feature.id, permission);

      const permissionFeature: PermissionFeatureDto = {
        ...feature,
        supportedActions: permittedActions,
        actions: permittedActions, // For hierarchy response
      };

      features.push(permissionFeature);
    }

    return features;
  }

  /**
   * Get only the actions that are permitted for a feature
   */
  private getPermittedActions(featureId: number, permission: any): any[] {
    const actions: any[] = [];
    
    const permissionFeature = permission.accessPermissionFeatures?.find(
      (pf: any) => pf.feature?.id === featureId
    );

    if (permissionFeature?.actions) {
      permissionFeature.actions.forEach((pa: any) => {
        if (pa.action) {
          actions.push({
            id: pa.action.id,
            type: pa.action.type || 'PRE_DEFINED',
            name: pa.action.name,
            description: pa.action.description || '',
            urn: pa.action.urn,
            property: pa.action.property || '',
            value: pa.action.value ? JSON.parse(pa.action.value) : null,
            state: pa.action.state || 'ENABLED',
            permissionKey: pa.action.permissionKey || '',
            path: pa.action.path || '',
            displayOrder: pa.action.displayOrder || 1,
            required: pa.action.required || false,
            dependencies: [],
            conflicts: [],
            tags: [],
            notifications: [],
            changeLog: {
              createdBy: pa.action.createdBy || 1,
              createdDateTime: pa.action.createdAt?.toISOString() || new Date().toISOString(),
              updatedBy: pa.action.updatedBy || 1,
              updatedDateTime: pa.action.updatedAt?.toISOString() || new Date().toISOString(),
            },
            links: [],
          });
        }
      });
    }

    return actions;
  }

  /**
   * Get client associations for a permission
   */
  private async getPermissionClients(permissionId: number): Promise<{ id: number; name: string }[]> {
    // This would need to be implemented based on your client-permission relationship
    // For now, returning empty array as clients relationship is not in the current schema
    return [];
  }

  /**
   * Check if a module or its descendants have permitted content
   */
  private async moduleHasPermittedContent(
    moduleId: number,
    permittedModuleIds: number[],
    permittedFeatureGroupIds: number[]
  ): Promise<boolean> {
    // Check if module itself is permitted
    if (permittedModuleIds.includes(moduleId)) {
      return true;
    }

    // Check if module has any permitted feature groups
    const moduleFeatureGroups: FeatureGroupListResponseDto = await this.featureGroupService.getFeatureGroupsByModule(moduleId, {});
    const hasPermittedFeatureGroups: boolean = moduleFeatureGroups.data.some(fg => 
      permittedFeatureGroupIds.includes(fg.id)
    );
    
    if (hasPermittedFeatureGroups) {
      return true;
    }

    // Check child modules recursively
    const childModules: ModuleListResponseDto = await this.moduleService.listModules({ parentId: moduleId });
    for (const childModule of childModules.modules) {
      const childHasContent: boolean = await this.moduleHasPermittedContent(
        childModule.id,
        permittedModuleIds,
        permittedFeatureGroupIds
      );
      if (childHasContent) {
        return true;
      }
    }

    return false;
  }


  /**
   * Check if a feature group or its descendants have permitted content
   */
  private async featureGroupHasPermittedContent(
    featureGroupId: number,
    permittedFeatureGroupIds: number[],
    permittedFeatureIds: number[]
  ): Promise<boolean> {
    // Check if feature group itself is permitted
    if (permittedFeatureGroupIds.includes(featureGroupId)) {
      return true;
    }

    // Filter out invalid feature IDs
    const validFeatureIds: number[] = permittedFeatureIds.filter(id => 
      id && typeof id === 'number' && !isNaN(id)
    );

    // Check if feature group has any permitted features
    if (validFeatureIds.length > 0) {
      const featuresResponse = await this.featureService.getFeaturesByFeatureGroup(featureGroupId, {});
      const hasPermittedFeatures = featuresResponse.data.some(f => 
        validFeatureIds.includes(f.id)
      );
      
      if (hasPermittedFeatures) {
        return true;
      }
    }

    // Check child feature groups recursively
    const childFeatureGroups: FeatureGroupDto[] = await this.featureGroupService.getChildFeatureGroups(featureGroupId);
    
    for (const childFg of childFeatureGroups) {
      const childHasContent: boolean = await this.featureGroupHasPermittedContent(
        childFg.id,
        permittedFeatureGroupIds,
        validFeatureIds
      );
      if (childHasContent) {
        return true;
      }
    }

    return false;
  }

  /**
   * Find the root module for a given module ID
   */
  private async findRootModule(moduleId: number, moduleMap: Map<number, any>): Promise<number> {
    const module = moduleMap.get(moduleId);
    if (!module) {
      return moduleId;
    }

    // If module has no parent, it's a root module
    if (!module.parentId) {
      return moduleId;
    }

    // Recursively find the root
    return this.findRootModule(module.parentId, moduleMap);
  }

  /**
   * Build filtered module hierarchy that only includes permitted content
   */
  private async buildFilteredModuleHierarchy(
    module: any,
    permittedModuleIds: number[],
    permittedFeatureGroupIds: number[],
    permittedFeatureIds: number[],
    permission: any,
    moduleMap: Map<number, any>
  ): Promise<PermissionModuleDto | null> {
    // Check if this module or its descendants have permitted content
    const hasContent = await this.moduleHasPermittedContent(
      module.id,
      permittedModuleIds,
      permittedFeatureGroupIds
    );

    if (!hasContent) {
      return null;
    }

    // Get feature groups for this module (only those with permitted content)
    const featureGroups = await this.buildFilteredFeatureGroupHierarchy(
      module.id,
      permittedFeatureGroupIds,
      permittedFeatureIds,
      permission
    );

    // Build child modules (only those with permitted content)
    const children: PermissionModuleDto[] = [];
    if (module.children) {
      for (const childRef of module.children) {
        const childModule = moduleMap.get(childRef.id);
        if (childModule) {
          const childHierarchy = await this.buildFilteredModuleHierarchy(
            childModule,
            permittedModuleIds,
            permittedFeatureGroupIds,
            permittedFeatureIds,
            permission,
            moduleMap
          );
          if (childHierarchy) {
            children.push(childHierarchy);
          }
        }
      }
    }

    return {
      ...module,
      children,
      featureGroups,
    };
  }

  /**
   * Build filtered feature group hierarchy that only includes permitted content
   */
  private async buildFilteredFeatureGroupHierarchy(
    moduleId: number,
    permittedFeatureGroupIds: number[],
    permittedFeatureIds: number[],
    permission: any
  ): Promise<PermissionFeatureGroupDto[]> {
    // Filter out invalid feature IDs
    const validFeatureIds: number[] = permittedFeatureIds.filter(id => 
      id && typeof id === 'number' && !isNaN(id)
    );
    
    // Get all feature groups for this module
    const response: FeatureGroupListResponseDto = await this.featureGroupService.getFeatureGroupsByModule(moduleId, {});
    const allFeatureGroups: FeatureGroupDto[] = response.data;
    
    // Filter to only include feature groups that have permitted content
    const filteredFeatureGroups: PermissionFeatureGroupDto[] = [];
    
    for (const fg of allFeatureGroups) {
      const hasContent: boolean = await this.featureGroupHasPermittedContent(
        fg.id,
        permittedFeatureGroupIds,
        validFeatureIds
      );
      
      if (hasContent) {
        const fgWithFeatures: PermissionFeatureGroupDto = await this.buildFeatureGroupWithOnlyPermittedFeatures(
          fg,
          validFeatureIds,
          permission
        );
        if (fgWithFeatures) {
          filteredFeatureGroups.push(fgWithFeatures);
        }
      }
    }
    
    return filteredFeatureGroups;
  }

  /**
   * Build feature group with only permitted features
   */
  private async buildFeatureGroupWithOnlyPermittedFeatures(
    featureGroup: any,
    permittedFeatureIds: number[],
    permission: any
  ): Promise<PermissionFeatureGroupDto> {
    // Filter out invalid feature IDs
    const validFeatureIds: number[]= permittedFeatureIds.filter(id => 
      id && typeof id === 'number' && !isNaN(id)
    );
    
    // Get only permitted features for this feature group
    const features: PermissionFeatureDto[] = await this.buildFeatureList(featureGroup.id, validFeatureIds, permission);
    
    // Get child feature groups (recursively)
    const childFeatureGroups: FeatureGroupDto[] = await this.featureGroupService.getChildFeatureGroups(featureGroup.id);
    const children: PermissionFeatureGroupDto[] = [];
    
    for (const childFg of childFeatureGroups) {
      const hasContent = await this.featureGroupHasPermittedContent(
        childFg.id,
        [],
        validFeatureIds
      );
      
      if (hasContent) {
        const childWithFeatures: PermissionFeatureGroupDto = await this.buildFeatureGroupWithOnlyPermittedFeatures(
          childFg,
          validFeatureIds,
          permission
        );
        children.push(childWithFeatures);
      }
    }

    return {
      ...featureGroup,
      children,
      features,
    };
  }

  /**
   * Build complete module hierarchy including parent modules
   */
  private async buildCompleteModuleHierarchy(
    moduleMap: Map<number, PermissionModuleDto>,
    featureGroupMap: Map<number, PermissionFeatureGroupDto>
  ): Promise<PermissionModuleDto[]> {
    // Get all modules to find parent relationships
    const moduleIds: number[] = Array.from(moduleMap.keys());
    const allModules = await this.prisma.accessModule.findMany({
      where: {
      },
      orderBy: {
        displayOrder: 'asc',
      },
    });

    // Build a map of all modules for easy lookup
    const allModulesMap: Map<number, any> = new Map<number, any>();
    allModules.forEach(m => allModulesMap.set(m.id, m));

    // Find all ancestor modules that need to be included
    const requiredModuleIds: Set<number> = new Set<number>(moduleIds);
    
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
    const completeModuleMap: Map<number, PermissionModuleDto> = new Map<number, PermissionModuleDto>();
    
    for (const moduleId of requiredModuleIds) {
      if (!completeModuleMap.has(moduleId)) {
        const module = allModulesMap.get(moduleId);
        if (!module) continue;

        // Check if this module already has permitted content
        const existingModule: PermissionModuleDto | undefined = moduleMap.get(moduleId);
        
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
            placements: [],
            tags: [],
            notifications: [],
            changeLog: {
              createdBy: module.createdBy || 1,
              createdDateTime: module.createdAt?.toISOString() || new Date().toISOString(),
              updatedBy: module.updatedBy || 1,
              updatedDateTime: module.updatedAt?.toISOString() || new Date().toISOString(),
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
    const rootModules: PermissionModuleDto[] = [];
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