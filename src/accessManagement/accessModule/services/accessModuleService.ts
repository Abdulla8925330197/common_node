import { injectable, inject } from 'inversify';
import { HttpStatusCode } from 'axios';
import TYPES from '../../../dependencyManager/types';
import { ModuleHierarchyService } from './moduleHierarchyService';
import {
  CreateModuleDto,
  ModuleDto,
  UpdateModuleDto,
  ListModulesQueryDto,
  ModuleListResponseDto,
  ModuleType,
  ModuleState,
  DisplayLayoutType,
  AccessModuleCreateInputDto,
  AccessModuleUpdateInputDto,
} from '../dto/accessModule.dto';
import { CustomError } from '../../../error/customError';
import { ERRORMESSAGE } from '../../../utils/errorMessage';
import { AccessModuleRepository, ModuleWithAllRelations, ModuleWithPlacements } from '../repositories/accessModuleRepository';

@injectable()
export class ModuleService {
  constructor(
    @inject(TYPES.ModuleRepository)
    private moduleRepository: AccessModuleRepository,
    @inject(TYPES.ModuleHierarchyService)
    private hierarchyService: ModuleHierarchyService,
  ) {}

  /**
   * Create a new module
   */
  async createModule(data: CreateModuleDto): Promise<ModuleDto> {
    try {
      // Validate module name uniqueness
      const existingName =
        await this.moduleRepository.prisma.accessModule.findFirst({
          where: {
            name: data.name,
          },
        });

      if (existingName) {
        throw new CustomError(
          ERRORMESSAGE.MODULE_NAME_EXISTS(data.name),
          HttpStatusCode.Conflict,
        );
      }

      // Check if URN already exists
      const existingModule = await this.moduleRepository.findByUrn(data.urn);
      if (existingModule) {
        throw new CustomError(
          ERRORMESSAGE.MODULE_URN_EXISTS(data.urn),
          HttpStatusCode.Conflict,
        );
      }

      // Validate URN format
      if (!data.urn.match(/^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/)) {
        throw new CustomError(
          ERRORMESSAGE.MODULE_URN_FORMAT,
          HttpStatusCode.BadRequest,
        );
      }

      // Validate parent module if provided
      let level: number = 0;
      if (data.parentId) {
        const parentModule = await this.moduleRepository.findById(
          data.parentId,
        );
        if (!parentModule) {
          throw new CustomError(
            ERRORMESSAGE.PARENT_MODULE_NOT_FOUND,
            HttpStatusCode.NotFound,
          );
        }

        if (parentModule.state !== 'ACTIVE') {
          throw new CustomError(
            ERRORMESSAGE.PARENT_MODULE_NOT_ACTIVE(
              parentModule.name,
              parentModule.state,
            ),
            HttpStatusCode.BadRequest,
          );
        }

        // Check maximum nesting level
        if (parentModule.level >= 2) {
          throw new CustomError(
            ERRORMESSAGE.MAX_NESTING_LEVEL,
            HttpStatusCode.BadRequest,
          );
        }

        level = parentModule.level + 1;

        // Validate URN hierarchy
        if (!data.urn.startsWith(parentModule.urn + '.')) {
          throw new CustomError(
            ERRORMESSAGE.URN_HIERARCHY(parentModule.urn),
            HttpStatusCode.BadRequest,
          );
        }
      }

      // Validate display layout types
      if (
        data.childrenDisplayLayoutType &&
        !['SEGMENT', 'TAB', 'CARD'].includes(data.childrenDisplayLayoutType)
      ) {
        throw new CustomError(
          ERRORMESSAGE.INVALID_CHILDREN_LAYOUT(data.childrenDisplayLayoutType),
          HttpStatusCode.BadRequest,
        );
      }

      if (
        data.featureGroupDisplayLayoutType &&
        !['SEGMENT', 'TAB', 'CARD'].includes(data.featureGroupDisplayLayoutType)
      ) {
        throw new CustomError(
          ERRORMESSAGE.INVALID_FEATUREGROUP_LAYOUT(
            data.featureGroupDisplayLayoutType,
          ),
          HttpStatusCode.BadRequest,
        );
      }

      // Validate placements
      const validPlacements: string[] = [
        'GLOBAL_SETTINGS',
        'CLIENT_SETTINGS',
        'USER_SETTINGS',
        'ADMIN_SETTINGS',
      ];
      if (data.placements) {
        const invalidPlacements: string[] = data.placements.filter(
          (p: string) => !validPlacements.includes(p),
        );
        if (invalidPlacements.length > 0) {
          throw new CustomError(
            ERRORMESSAGE.INVALID_PLACEMENTS(
              invalidPlacements.join(', '),
              validPlacements.join(', '),
            ),
            HttpStatusCode.BadRequest,
          );
        }
      }

      // Prepare data for creation
      const createData: AccessModuleCreateInputDto = {
        type: data.type as ModuleType,
        name: data.name,
        urn: data.urn,
        description: data.description,
        state: data.state ?? 'ACTIVE',
        displayOrder: data.displayOrder ?? 1,
        icon: data.icon,
        path: data.path,
        childrenDisplayLayoutType: data.childrenDisplayLayoutType ?? undefined,
        childrenDisplayLayoutModel: data.childrenDisplayLayoutModel
          ? JSON.stringify(data.childrenDisplayLayoutModel)
          : null,
        featureGroupDisplayLayoutType:
          data.featureGroupDisplayLayoutType ?? undefined,
        featureGroupDisplayLayoutModel: data.featureGroupDisplayLayoutModel
          ? JSON.stringify(data.featureGroupDisplayLayoutModel)
          : null,
        createdByProfile: { connect: { id: data.createdBy } },
        updatedByProfile: { connect: { id: data.updatedBy } },
        parent: data.parentId ? { connect: { id: data.parentId } } : undefined,
        accessModulePlacements: data.placements
          ? {
              create: data.placements.map((placement) => ({
                placement,
                createdByProfile: { connect: { id: data.createdBy } },
                updatedByProfile: { connect: { id: data.updatedBy } },
              })),
            }
          : undefined,
        accessModuleTags: data.tags
          ? {
              create: data.tags.map((tag) => ({
                ...tag,
                createdByProfile: { connect: { id: data.createdBy } },
                updatedByProfile: { connect: { id: data.updatedBy } },
              })),
            }
          : undefined,
        accessModuleNotifications: data.notifications
          ? {
              create: data.notifications.map((notification) => ({
                ...notification,
                createdByProfile: { connect: { id: data.createdBy } },
                updatedByProfile: { connect: { id: data.updatedBy } },
              })),
            }
          : undefined,
        accessModuleLinks: data.links
          ? {
              create: data.links.map((link) => ({
                ...link,
                createdByProfile: { connect: { id: data.createdBy } },
                updatedByProfile: { connect: { id: data.updatedBy } },
              })),
            }
          : undefined,
      };

      const module = await this.moduleRepository.createModule({
        ...createData,
        createdBy: data.createdBy,
        updatedBy: data.updatedBy
      });
      return this.mapToModuleDto(module);
    } catch (error: unknown) {
      if (error instanceof CustomError) {
        throw error;
      }
      throw new CustomError(
        ERRORMESSAGE.FAILED_CREATE_MODULE,
        HttpStatusCode.InternalServerError,
      );
    }
  }

  /**
   * Update an existing module
   */
  async updateModule(id: number, data: UpdateModuleDto): Promise<ModuleDto> {
    try {
      const existingModule = await this.moduleRepository.findById(id);
      if (!existingModule) {
        throw new CustomError(
          ERRORMESSAGE.MODULE_NOT_FOUND,
          HttpStatusCode.NotFound,
        );
      }

      // Validate state transitions
      if (data.state && data.state !== existingModule.state) {
        const validTransitions: { [key: string]: string[] } = {
          ACTIVE: ['INACTIVE', 'ARCHIVED'],
          INACTIVE: ['ACTIVE', 'ARCHIVED'],
          ARCHIVED: [], // Cannot transition from ARCHIVED
        };

        if (!validTransitions[existingModule.state].includes(data.state)) {
          throw new CustomError(
            ERRORMESSAGE.INVALID_STATE_TRANSITION(
              existingModule.state,
              data.state,
            ),
            HttpStatusCode.BadRequest,
          );
        }

        // Check if module has active children before archiving
        if (data.state === 'ARCHIVED') {
          const activeChildren: number =
            await this.moduleRepository.prisma.accessModule.count({
              where: {
                parentId: id,
                state: { not: 'ARCHIVED' },
              },
            });

          if (activeChildren > 0) {
            throw new CustomError(
              ERRORMESSAGE.CANNOT_ARCHIVE_WITH_ACTIVE_CHILDREN,
              HttpStatusCode.BadRequest,
            );
          }
        }
      }

      // Check if URN is being changed and already exists
      if (data.urn && data.urn !== existingModule.urn) {
        // Prevent URN change for PREDEFINED modules
        if (existingModule.type === 'PRE_DEFINED') {
          throw new CustomError(
            ERRORMESSAGE.CANNOT_CHANGE_URN_PREDEFINED,
            HttpStatusCode.BadRequest,
          );
        }

        const moduleWithUrn = await this.moduleRepository.findByUrn(data.urn);
        if (moduleWithUrn) {
          throw new CustomError(
            ERRORMESSAGE.MODULE_URN_EXISTS(data.urn),
            HttpStatusCode.Conflict,
          );
        }
      }

      // Validate name uniqueness if being changed
      if (data.name && data.name !== existingModule.name) {
        const moduleWithName =
          await this.moduleRepository.prisma.accessModule.findFirst({
            where: {
              name: data.name,
              id: { not: id },
            },
          });

        if (moduleWithName) {
          throw new CustomError(
            ERRORMESSAGE.MODULE_NAME_EXISTS(data.name),
            HttpStatusCode.Conflict,
          );
        }
      }

      // Validate parent module if provided
      if (data.parentId !== undefined) {
        if (data.parentId === id) {
          throw new CustomError(
            ERRORMESSAGE.MODULE_SELF_PARENT,
            HttpStatusCode.BadRequest,
          );
        }

        if (data.parentId) {
          const parentModule = await this.moduleRepository.findById(
            data.parentId,
          );
          if (!parentModule) {
            throw new CustomError(
              ERRORMESSAGE.PARENT_MODULE_NOT_FOUND,
              HttpStatusCode.NotFound,
            );
          }

          // Check for circular reference
          const ancestors = await this.moduleRepository.getAncestors(
            data.parentId,
          );
          if (ancestors.some((ancestor) => ancestor.id === id)) {
            throw new CustomError(
              ERRORMESSAGE.MODULE_CIRCULAR_REFERENCE,
              HttpStatusCode.BadRequest,
            );
          }
        }
      }

      // Prepare update data
      const updateData: AccessModuleUpdateInputDto = {
        type: data.type as ModuleType,
        name: data.name,
        urn: data.urn,
        description: data.description,
        state: data.state as ModuleState,
        displayOrder: data.displayOrder,
        icon: data.icon,
        path: data.path,
        childrenDisplayLayoutType: data.childrenDisplayLayoutType ?? undefined,
        childrenDisplayLayoutModel: data.childrenDisplayLayoutModel
          ? JSON.stringify(data.childrenDisplayLayoutModel)
          : null,
        featureGroupDisplayLayoutType:
          data.featureGroupDisplayLayoutType ?? undefined,
        featureGroupDisplayLayoutModel: data.featureGroupDisplayLayoutModel
          ? JSON.stringify(data.featureGroupDisplayLayoutModel)
          : null,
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
        // Delete existing placements
        await this.moduleRepository.deletePlacements(id);
        // Create new placements
        if (data.placements.length > 0) {
          updateData.accessModulePlacements = {
            create: data.placements.map((placement) => ({
              placement,
              createdByProfile: { connect: { id: data.updatedBy } },
              updatedByProfile: { connect: { id: data.updatedBy } },
            })),
          };
        }
      }

      // Handle tags update
      if (data.tags !== undefined) {
        await this.moduleRepository.deleteTags(id);
        if (data.tags.length > 0) {
          updateData.accessModuleTags = {
            create: data.tags.map((tag) => ({
              ...tag,
              createdByProfile: { connect: { id: data.updatedBy } },
              updatedByProfile: { connect: { id: data.updatedBy } },
            })),
          };
        }
      }

      // Handle notifications update
      if (data.notifications !== undefined) {
        await this.moduleRepository.deleteNotifications(id);
        if (data.notifications.length > 0) {
          updateData.accessModuleNotifications = {
            create: data.notifications.map((notification) => ({
              ...notification,
              createdByProfile: { connect: { id: data.updatedBy } },
              updatedByProfile: { connect: { id: data.updatedBy } },
            })),
          };
        }
      }

      // Handle links update
      if (data.links !== undefined) {
        await this.moduleRepository.deleteLinks(id);
        if (data.links.length > 0) {
          updateData.accessModuleLinks = {
            create: data.links.map((link) => ({
              ...link,
              createdByProfile: { connect: { id: data.updatedBy } },
              updatedByProfile: { connect: { id: data.updatedBy } },
            })),
          };
        }
      }

      const module = await this.moduleRepository.updateModule(id, updateData);
      return this.mapToModuleDto(module);
    } catch (error: unknown) {
      if (error instanceof CustomError) {
        throw error;
      }
      throw new CustomError(
        ERRORMESSAGE.FAILED_UPDATE_MODULE,
        HttpStatusCode.InternalServerError,
      );
    }
  }

  /**
   * Get a module by ID
   */
  async getModuleById(id: number): Promise<ModuleDto> {
    try {
      const module = await this.moduleRepository.findById(id);
      if (!module) {
        throw new CustomError(
          ERRORMESSAGE.MODULE_NOT_FOUND,
          HttpStatusCode.NotFound,
        );
      }
      return this.mapToModuleDtoWithAllRelations(module);
    } catch (error: unknown) {
      if (error instanceof CustomError) {
        throw error;
      }
      throw new CustomError(
        ERRORMESSAGE.FAILED_GET_MODULE,
        HttpStatusCode.InternalServerError,
      );
    }
  }

  /**
   * List modules with optional filters
   */
  async listModules(
    query: ListModulesQueryDto,
  ): Promise<ModuleListResponseDto> {
    try {
      const where: Record<string, unknown> = {};

      if (query.state) {
        where.state = query.state;
      }

      if (query.parentId !== undefined) {
        where.parentId = query.parentId;
      } else {
        // When no parentId is specified, return only root modules (parentId = null)
        where.parentId = null;
      }

      if (query.placements && query.placements.length > 0) {
        where.accessModulePlacements = {
          some: {
            placement: { in: query.placements },
          },
        };
      }

      const offset: number = query.offset || 0;
      const limit: number = query.limit || 20;

      const modules: ModuleWithPlacements[] = await this.moduleRepository.findMany({
        where,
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
        orderBy: [
          { level: 'asc' },
          { displayOrder: 'asc' },
          { name: 'asc' },
        ],
      });

      // Get total count using Prisma directly
      const totalCount: number = await this.moduleRepository.prisma.accessModule.count({ where });

      return {
        modules: modules.map((module) => this.mapToModuleDto(module)),
        totalCount,
      };
    } catch (error: unknown) {
      console.error('Error listing modules:', error);
      throw new CustomError(
        ERRORMESSAGE.FAILED_LIST_MODULES(
          error instanceof Error ? error.message : 'Unknown error',
        ),
        HttpStatusCode.InternalServerError,
      );
    }
  }

  /**
   * Delete a module (soft delete)
   */
  async deleteModule(id: number, deletedBy?: number): Promise<void> {
    try {
      const module = await this.moduleRepository.findById(id);
      if (!module) {
        throw new CustomError(
          ERRORMESSAGE.MODULE_NOT_FOUND,
          HttpStatusCode.NotFound,
        );
      }

      await this.moduleRepository.deleteModule(id, deletedBy || 0);
    } catch (error: unknown) {
      if (error instanceof CustomError) {
        throw error;
      }
      throw new CustomError(
        ERRORMESSAGE.FAILED_DELETE_MODULE,
        HttpStatusCode.InternalServerError,
      );
    }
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
          : (displayModel as Record<string, unknown>);

      return {
        allowSelectAll:
          (model as Record<string, unknown>).allowSelectAll !== undefined
            ? Boolean((model as Record<string, unknown>).allowSelectAll)
            : true,
        expandable:
          (model as Record<string, unknown>).expandable !== undefined
            ? Boolean((model as Record<string, unknown>).expandable)
            : true,
        defaultExpanded:
          (model as Record<string, unknown>).defaultExpanded !== undefined
            ? Boolean((model as Record<string, unknown>).defaultExpanded)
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
   * Map entity to DTO with all relations
   */
  private mapToModuleDtoWithAllRelations(module: ModuleWithAllRelations): ModuleDto {
    // Group notifications by type and collect emails
    const notificationGroups: Map<string, string[]> = new Map<
      string,
      string[]
    >();
    module.accessModuleNotifications?.forEach(
      (n: { type: string; email: string }) => {
        if (!notificationGroups.has(n.type)) {
          notificationGroups.set(n.type, []);
        }
        notificationGroups.get(n.type)!.push(n.email);
      },
    );

    return {
      id: module.id,
      type: module.type as ModuleType,
      name: module.name,
      urn: module.urn,
      description: module.description,
      state: module.state as ModuleState,
      displayOrder: module.displayOrder,
      icon: module.icon,
      path: module.path,
      children:
        module.children?.map((child) => this.mapToModuleDtoWithAllRelations(child)) || [],
      childrenDisplayConfig: {
        layoutType:
          module.childrenDisplayLayoutType as DisplayLayoutType | null,
        ...(module.childrenDisplayLayoutType === 'CARD' && {
          cardConfig: this.parseCardConfig(module.childrenDisplayLayoutModel),
        }),
      },
      featureGroupDisplayConfig: {
        layoutType:
          module.featureGroupDisplayLayoutType as DisplayLayoutType | null,
        ...(module.featureGroupDisplayLayoutType === 'CARD' && {
          cardConfig: this.parseCardConfig(
            module.featureGroupDisplayLayoutModel,
          ),
        }),
      },
      placements: module.accessModulePlacements?.map((p) => p.placement) || [],
      tags:
        module.accessModuleTags?.map((t) => ({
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
        createdBy: module.createdBy,
        createdDateTime: module.createdAt.toISOString(),
        updatedBy: module.updatedBy,
        updatedDateTime: module.updatedAt.toISOString(),
      },
      links:
        module.accessModuleLinks?.map((l) => ({
          rel: l.rel,
          href: l.href,
          method: l.method,
          contentType: l.contentType,
          authenticate: l.authenticate,
        })) || [],
    };
  }

  /**
   * Map entity to DTO
   */
  private mapToModuleDto(module: ModuleWithPlacements): ModuleDto {
    // Group notifications by type and collect emails
    const notificationGroups: Map<string, string[]> = new Map<
      string,
      string[]
    >();
    
    // Since ModuleWithPlacements doesn't have notifications, we'll use empty arrays
    // In a real implementation, you might need to fetch this data separately
    
    return {
      id: module.id,
      type: module.type as ModuleType,
      name: module.name,
      urn: module.urn,
      description: module.description,
      state: module.state as ModuleState,
      displayOrder: module.displayOrder,
      icon: module.icon,
      path: module.path,
      children: [], // ModuleWithPlacements doesn't include children
      childrenDisplayConfig: {
        layoutType:
          module.childrenDisplayLayoutType as DisplayLayoutType | null,
        ...(module.childrenDisplayLayoutType === 'CARD' && {
          cardConfig: this.parseCardConfig(module.childrenDisplayLayoutModel),
        }),
      },
      featureGroupDisplayConfig: {
        layoutType:
          module.featureGroupDisplayLayoutType as DisplayLayoutType | null,
        ...(module.featureGroupDisplayLayoutType === 'CARD' && {
          cardConfig: this.parseCardConfig(
            module.featureGroupDisplayLayoutModel,
          ),
        }),
      },
      placements: module.placements?.map((p) => p.placement) || [],
      tags: [], // ModuleWithPlacements doesn't include tags
      notifications: [], // ModuleWithPlacements doesn't include notifications
      changeLog: {
        createdBy: module.createdBy,
        createdDateTime: module.createdAt.toISOString(),
        updatedBy: module.updatedBy,
        updatedDateTime: module.updatedAt.toISOString(),
      },
      links: [], // ModuleWithPlacements doesn't include links
    };
  }
}
