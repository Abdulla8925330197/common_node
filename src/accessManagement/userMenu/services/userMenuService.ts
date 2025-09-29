import { injectable, inject } from 'inversify';
import { PrismaClient } from '@prisma/client';
// import TYPES from '../../dependencyManager/types';
// import { NotFoundError } from '../../error/notFoundError';
import { UserMenuHierarchyDto, MenuModuleDto, MenuFeatureGroupDto, MenuFeatureDto, MenuActionDto } from '../dto/userMenu.dto';
import TYPES from 'src/dependencyManager/types';
import { NotFoundError } from 'src/error/notFoundError';

@injectable()
export class UserMenuService {
  private prisma: PrismaClient;

  constructor(
    @inject(TYPES.PrismaClient) prisma: PrismaClient
  ) {
    this.prisma = prisma;
  }

  /**
   * Get menu hierarchy for a user based on their roles and permissions
   */
  async getUserMenuHierarchy(userId: number): Promise<UserMenuHierarchyDto> {
    // Check if user exists
    const user = await this.prisma.profile.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Get user's roles with permissions
    const userRoles = await this.prisma.profileAccessRole.findMany({
      where: { profileId: userId },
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
    });

    // Collect all permission IDs
    const permissionIds = new Set<number>();
    
    for (const roleAssignment of userRoles) {
      const role = roleAssignment.role;
      
      // Collect from direct permissions
      for (const permRole of role.accessPermissionRoles) {
        permissionIds.add(permRole.permission.id);
      }
    }

    // Get all permissions with their features in one query
    const permissions = await this.prisma.accessPermission.findMany({
      where: {
        id: { in: Array.from(permissionIds) },
      },
      include: {
        accessPermissionFeatures: {
          include: {
            feature: {
              include: {
                featureGroup: {
                  include: {
                    module: true,
                  },
                },
                accessFeatureTags: true,
                accessFeatureNotifications: true,
                accessFeatureLinks: true,
                accessFeaturePlacements: true,
              },
            },
            actions: {
              include: {
                action: {
                  include: {
                    accessActionTags: true,
                    accessActionNotifications: true,
                    accessActionLinks: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Build maps for modules, feature groups, and features
    const moduleMap = new Map<number, any>();
    const featureGroupMap = new Map<number, any>();
    const featureMap = new Map<number, any>();

    // Process all permissions
    for (const permission of permissions) {
      for (const permFeature of permission.accessPermissionFeatures) {
        const feature = permFeature.feature;
        const featureGroup = feature.featureGroup;
        const module = featureGroup.module;
        
        // Store module
        if (!moduleMap.has(module.id)) {
          moduleMap.set(module.id, module);
        }
        
        // Store feature group
        if (!featureGroupMap.has(featureGroup.id)) {
          featureGroupMap.set(featureGroup.id, {
            ...featureGroup,
            features: [],
          });
        }
        
        // Store feature with actions
        if (!featureMap.has(feature.id)) {
          const actions = permFeature.actions.map(a => this.mapToActionDto(a.action));
          featureMap.set(feature.id, {
            ...feature,
            supportedActions: actions,
          });
        }
      }
    }

    // Build hierarchy
    const modules = await this.buildModuleHierarchy(moduleMap, featureGroupMap, featureMap);
    
    return modules;
  }

  /**
   * Build module hierarchy from collected data
   */
  private async buildModuleHierarchy(
    moduleMap: Map<number, any>,
    featureGroupMap: Map<number, any>,
    featureMap: Map<number, any>
  ): Promise<MenuModuleDto[]> {
    const modules: MenuModuleDto[] = [];
    
    // Get all modules with full details
    const moduleIds = Array.from(moduleMap.keys());
    if (moduleIds.length === 0) {
      return modules;
    }

    const fullModules = await this.prisma.accessModule.findMany({
      where: {
        id: { in: moduleIds },
      },
      include: {
        accessModuleTags: true,
        accessModuleNotifications: true,
        accessModuleLinks: true,
        accessModulePlacements: true,
        children: {
          where: {},
        },
        accessFeatureGroups: {
          where: {},
          include: {
            accessFeatureGroupTags: true,
            accessFeatureGroupNotifications: true,
            accessFeatureGroupLinks: true,
            accessFeatures: {
              where: {},
              include: {
                accessFeatureTags: true,
                accessFeatureNotifications: true,
                accessFeatureLinks: true,
                accessFeaturePlacements: true,
              },
            },
          },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    // Build module DTOs
    for (const module of fullModules) {
      // Only include root modules (no parent) in the top level
      if (!module.parentId) {
        const moduleDto = await this.mapToModuleDto(module, featureGroupMap, featureMap);
        if (moduleDto) {
          modules.push(moduleDto);
        }
      }
    }

    return modules;
  }

  /**
   * Map database module to DTO
   */
  private async mapToModuleDto(
    module: any,
    featureGroupMap: Map<number, any>,
    featureMap: Map<number, any>
  ): Promise<MenuModuleDto | null> {
    // Get accessible feature groups for this module
    const accessibleFeatureGroups = module.accessFeatureGroups.filter((fg: any) => 
      featureGroupMap.has(fg.id)
    );

    // If no accessible feature groups and no children, skip this module
    if (accessibleFeatureGroups.length === 0 && (!module.children || module.children.length === 0)) {
      return null;
    }

    // Build feature groups
    const featureGroups: MenuFeatureGroupDto[] = [];
    for (const fg of accessibleFeatureGroups) {
      const features = fg.accessFeatures
        .filter((f: any) => featureMap.has(f.id))
        .map((f: any) => this.mapToFeatureDto(f, featureMap.get(f.id).supportedActions));

      if (features.length > 0) {
        featureGroups.push({
          type: fg.type as 'PRE_DEFINED' | 'CUSTOM',
          id: fg.id,
          name: fg.name,
          urn: fg.urn,
          description: fg.description || '',
          state: fg.state as 'ACTIVE' | 'INACTIVE',
          displayOrder: fg.displayOrder,
          icon: fg.icon || 'folder',
          path: fg.path || '',
          parent: {},
          children: [],
          features: features,
          childrenDisplayConfig: {
            layoutType: null,
          },
          featureDisplayConfig: {
            layoutType: null,
          },
          actionDisplayConfig: {
            layoutType: null,
          },
          module: {
            id: module.id,
          },
          placements: [],
          tags: [],
          notifications: [],
          changeLog: {
            createdBy: fg.createdBy || 0,
            createdDateTime: fg.createdAt?.toISOString() || new Date().toISOString(),
            updatedBy: fg.updatedBy || 0,
            updatedDateTime: fg.updatedAt?.toISOString() || new Date().toISOString(),
            deletedBy: null,
            deletedDateTime: null,
          },
          links: [],
        });
      }
    }

    // Build child modules recursively
    const children: MenuModuleDto[] = [];
    if (module.children) {
      for (const child of module.children) {
        const childModule = await this.prisma.accessModule.findUnique({
          where: { id: child.id },
          include: {
            accessModuleTags: true,
            accessModuleNotifications: true,
            accessModuleLinks: true,
            accessModulePlacements: true,
            children: {
              where: { },
            },
            accessFeatureGroups: {
              where: { },
              include: {
                accessFeatureGroupTags: true,
                accessFeatureGroupNotifications: true,
                accessFeatureGroupLinks: true,
                accessFeatures: {
                  where: { },
                  include: {
                    accessFeatureTags: true,
                    accessFeatureNotifications: true,
                    accessFeatureLinks: true,
                    accessFeaturePlacements: true,
                  },
                },
              },
            },
          },
        });
        
        if (childModule) {
          const childDto = await this.mapToModuleDto(childModule, featureGroupMap, featureMap);
          if (childDto) {
            children.push(childDto);
          }
        }
      }
    }

    // Parse display configs
    const childrenDisplayConfig = {
      layoutType: module.childrenDisplayLayoutType || 'LIST',
      layoutModel: module.childrenDisplayLayoutModel ? JSON.parse(module.childrenDisplayLayoutModel) : null
    };
    const featureGroupDisplayConfig = {
      layoutType: module.featureGroupDisplayLayoutType || 'TAB',
      layoutModel: module.featureGroupDisplayLayoutModel ? JSON.parse(module.featureGroupDisplayLayoutModel) : null
    };
    const featureDisplayConfig = { layoutType: 'LIST' };
    const actionDisplayConfig = { layoutType: 'STACK' };

    return {
      type: module.type as 'PRE_DEFINED' | 'CUSTOM',
      id: module.id,
      name: module.name,
      urn: module.urn,
      description: module.description || '',
      state: module.state as 'ACTIVE' | 'INACTIVE',
      displayOrder: module.displayOrder,
      icon: module.icon || 'folder',
      path: module.path || '',
      children: children,
      featureGroups: featureGroups,
      childrenDisplayConfig: childrenDisplayConfig,
      featureGroupDisplayConfig: featureGroupDisplayConfig,
      featureDisplayConfig: featureDisplayConfig,
      actionDisplayConfig: actionDisplayConfig,
      module: { id: module.id },
      parent: module.parentId ? { id: module.parentId } : undefined,
      placements: module.accessModulePlacements.map((p: any) => p.placement),
      tags: module.accessModuleTags.map((t: any) => ({
        key: t.key,
        value: t.value,
      })),
      notifications: module.accessModuleNotifications.map((n: any) => ({
        type: n.type,
        emails: n.email ? [n.email] : [],
      })),
      changeLog: {
        createdBy: module.createdBy,
        createdDateTime: module.createdAt.toISOString(),
        updatedBy: module.updatedBy,
        updatedDateTime: module.updatedAt.toISOString(),
        deletedBy: module.deletedBy,
        deletedDateTime: module.deletedAt?.toISOString() || null,
      },
      links: module.accessModuleLinks.map((l: any) => ({
        rel: l.rel,
        href: l.href,
        method: l.method,
        contentType: l.contentType,
        authenticate: l.authenticate,
      })),
    };
  }

  /**
   * Map database feature to DTO
   */
  private mapToFeatureDto(feature: any, supportedActions: MenuActionDto[]): MenuFeatureDto {
    const actionDisplayConfig = {
      layoutType: 'LIST',
      layoutModel: null
    };

    return {
      id: feature.id,
      type: feature.type as 'PRE_DEFINED' | 'CUSTOM',
      name: feature.name,
      urn: feature.urn,
      description: feature.description || '',
      state: feature.state as 'ACTIVE' | 'INACTIVE',
      displayOrder: feature.displayOrder,
      permissionKey: feature.urn || '',
      icon: feature.icon || 'feature',
      path: feature.path || '',
      required: false,
      supportedActions: supportedActions,
      actionDisplayConfig: actionDisplayConfig,
      featureGroup: { id: feature.featureGroupId },
      placements: feature.accessFeaturePlacements.map((p: any) => p.placement),
      tags: feature.accessFeatureTags.map((t: any) => ({
        key: t.key,
        value: t.value,
      })),
      notifications: feature.accessFeatureNotifications.map((n: any) => ({
        type: n.type,
        emails: n.email ? [n.email] : [],
      })),
      changeLog: {
        createdBy: feature.createdBy,
        createdDateTime: feature.createdAt.toISOString(),
        updatedBy: feature.updatedBy,
        updatedDateTime: feature.updatedAt.toISOString(),
        deletedBy: feature.deletedBy,
        deletedDateTime: feature.deletedAt?.toISOString() || null,
      },
      links: feature.accessFeatureLinks.map((l: any) => ({
        rel: l.rel,
        href: l.href,
        method: l.method,
        contentType: l.contentType,
        authenticate: l.authenticate,
      })),
    };
  }

  /**
   * Map database action to DTO
   */
  private mapToActionDto(action: any): MenuActionDto {
    const value = { type: 'BOOLEAN', defaultValue: true };

    return {
      id: action.id,
      type: action.type as 'PRE_DEFINED' | 'CUSTOM',
      name: action.name,
      description: action.description || '',
      urn: action.urn,
      property: action.name || '',
      value: value,
      state: 'ENABLED' as 'ENABLED' | 'DISABLED',
      permissionKey: action.urn || '',
      path: '',
      displayOrder: action.displayOrder,
      required: false,
      dependencies: [],
      conflicts: [],
      tags: action.accessActionTags?.map((t: any) => ({
        key: t.key,
        value: t.value,
      })) || [],
      notifications: action.accessActionNotifications?.map((n: any) => ({
        type: n.type,
        emails: n.email ? [n.email] : [],
      })) || [],
      changeLog: {
        createdBy: action.createdBy || 0,
        createdDateTime: action.createdAt?.toISOString() || new Date().toISOString(),
        updatedBy: action.updatedBy || 0,
        updatedDateTime: action.updatedAt?.toISOString() || new Date().toISOString(),
        deletedBy: action.deletedBy || null,
        deletedDateTime: action.deletedAt?.toISOString() || null,
      },
      links: action.accessActionLinks?.map((l: any) => ({
        rel: l.rel,
        href: l.href,
        method: l.method,
        contentType: l.contentType,
        authenticate: l.authenticate,
      })) || [],
    };
  }
}