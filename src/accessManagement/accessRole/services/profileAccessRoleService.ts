import { injectable, inject } from 'inversify';
import { PrismaClient } from '@prisma/client';
import * as jsonpatch from 'fast-json-patch';
import { HttpStatusCode } from 'axios';
import {
  ProfileAccessRoleDto,
  ProfileRolesDto,
  CreateProfileAccessRoleDto,
  DeleteProfileAccessRoleDto,
} from '../dto/profileAccessRole.dto';
import TYPES from '../../../dependencyManager/types';
import { NotFoundError } from '../../../error/notFoundError';
import { CustomError } from '../../../error/customError';

@injectable()
export class ProfileAccessRoleService {
  private prisma: PrismaClient;

  constructor(
    @inject(TYPES.PrismaClient) prisma: PrismaClient
  ) {
    this.prisma = prisma;
  }

  /**
   * Get roles for a profile
   */
  async getProfileRoles(profileId: number): Promise<ProfileRolesDto> {
    // Check if profile exists
    const profile = await this.prisma.profile.findUnique({
      where: { id: profileId },
      include: {
        profileAccessRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                type: true,
                state: true,
                description: true,
                createdAt: true,
                createdBy: true,
                updatedAt: true,
                updatedBy: true,
                startDate: true,
                endDate: true,
                functionalAreaId: true,
                functionalArea: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                  },
                }
              },
            },
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundError('Profile not found');
    }

    return {
      profileId,
      roles: profile.profileAccessRoles.map((par) => ({
        id: par.role.id,
        name: par.role.name,
        type: par.role.type,
        state: par.role.state,
        description: par.role.description,
        createdAt: par.role.createdAt,
        createdBy: par.role.createdBy,
        updatedAt: par.role.updatedAt,
        updatedBy: par.role.updatedBy,
        startDate: par.role.startDate,
        endDate: par.role.endDate,
        functionalAreaId: par.role.functionalAreaId,
        cloneId: 0,
        isExternal: true ,
        statusId: 0,
        archivedAt: null,
        functionalArea: par.role.functionalArea,
        status: { id: 0, statusName: '' },
      })),
    } as unknown as ProfileRolesDto;
  }

  /**
   * Patch profile roles using JSON Patch operations
   */
  async patchProfileRoles(
    profileId: number,
    operations: jsonpatch.Operation[],
    createdBy: number,
    updatedBy: number
  ): Promise<ProfileRolesDto> {
    // Get current roles
    const currentData = await this.getProfileRoles(profileId);

    // Create a document for patching
    const document = {
      roles: currentData.roles.map(r => ({ id: r.id })),
    };

    // Apply patches
    const patchResult = jsonpatch.applyPatch(document, operations);
    
    if (!patchResult.newDocument) {
      throw new CustomError('Failed to apply patches', HttpStatusCode.BadRequest);
    }

    // Validate the new roles structure
    const newRoles = patchResult.newDocument.roles;
    if (!Array.isArray(newRoles)) {
      throw new CustomError('Invalid patch result: roles must be an array', HttpStatusCode.BadRequest);
    }

    // Extract role IDs
    const newRoleIds = newRoles.map((role: any) => {
      if (typeof role.id !== 'number') {
        throw new CustomError('Invalid role format: id must be a number', HttpStatusCode.BadRequest);
      }
      return role.id;
    });

    // Validate that all roles exist and are active
    const validRoles = await this.prisma.accessRole.findMany({
      where: {
        id: { in: newRoleIds },
        state: 'ACTIVE',
      },
    });

    const validRoleIds = validRoles.map(r => r.id);
    const invalidRoleIds = newRoleIds.filter(id => !validRoleIds.includes(id));

    if (invalidRoleIds.length > 0) {
      throw new CustomError(
        `The following role IDs are invalid or inactive: ${invalidRoleIds.join(', ')}`,
        HttpStatusCode.BadRequest
      );
    }

    // Update roles in a transaction
    await this.prisma.$transaction(async (tx) => {
      // Delete existing role assignments
      await tx.profileAccessRole.deleteMany({
        where: { profileId },
      });

      // Create new role assignments
      if (newRoleIds.length > 0) {
        await tx.profileAccessRole.createMany({
          data: newRoleIds.map(roleId => ({
            profileId,
            roleId,
            createdBy,
            updatedBy,
          })),
        });
      }
    });

    // Return updated roles
    return await this.getProfileRoles(profileId);
  }

  /**
   * Add a role to a profile
   */
  async addProfileRole(data: CreateProfileAccessRoleDto): Promise<ProfileAccessRoleDto> {
    // Check if profile exists
    const profile = await this.prisma.profile.findUnique({
      where: { id: data.profileId },
    });

    if (!profile) {
      throw new NotFoundError('Profile not found');
    }

    // Check if role exists and is active
    const role = await this.prisma.accessRole.findFirst({
      where: {
        id: data.roleId,
        state: 'ACTIVE',
      },
    });

    if (!role) {
      throw new NotFoundError('Role not found or inactive');
    }

    // Check if assignment already exists
    const existing = await this.prisma.profileAccessRole.findFirst({
      where: {
        profileId: data.profileId,
        roleId: data.roleId,
      },
    });

    if (existing) {
      throw new CustomError('Role already assigned to profile', HttpStatusCode.BadRequest);
    }

    // Create assignment
    const assignment = await this.prisma.profileAccessRole.create({
      data: {
        profileId: data.profileId,
        roleId: data.roleId,
        createdBy: data.createdBy,
        updatedBy: data.updatedBy,
      },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            type: true,
            state: true,
            description: true,
            createdAt: true,
            createdBy: true,
            updatedAt: true,
            updatedBy: true,
            startDate: true,
            endDate: true,
            functionalAreaId: true,
            functionalArea: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
          },
        },
      },
    });

    return {
      id: assignment.id,
      profileId: assignment.profileId,
      roleId: assignment.roleId,
      role: assignment.role,
    } as ProfileAccessRoleDto;
  }

  /**
   * Remove a role from a profile
   */
  async removeProfileRole(data: DeleteProfileAccessRoleDto): Promise<void> {
    const deleted = await this.prisma.profileAccessRole.deleteMany({
      where: {
        profileId: data.profileId,
        roleId: data.roleId,
      },
    });

    if (deleted.count === 0) {
      throw new NotFoundError('Role assignment not found');
    }
  }

  /**
   * Replace all roles for a profile
   */
  async replaceProfileRoles(profileId: number, roleIds: number[], createdBy: number, updatedBy: number): Promise<ProfileRolesDto> {
    // Check if profile exists
    const profile = await this.prisma.profile.findUnique({
      where: { id: profileId },
    });

    if (!profile) {
      throw new NotFoundError('Profile not found');
    }

    // Validate that all roles exist and are active
    if (roleIds.length > 0) {
      const validRoles = await this.prisma.accessRole.findMany({
        where: {
          id: { in: roleIds },
          state: 'ACTIVE',
        },
      });

      const validRoleIds = validRoles.map(r => r.id);
      const invalidRoleIds = roleIds.filter(id => !validRoleIds.includes(id));

      if (invalidRoleIds.length > 0) {
        throw new CustomError(
          `The following role IDs are invalid or inactive: ${invalidRoleIds.join(', ')}`,
          HttpStatusCode.BadRequest
        );
      }
    }

    // Replace roles in a transaction
    await this.prisma.$transaction(async (tx) => {
      // Delete existing role assignments
      await tx.profileAccessRole.deleteMany({
        where: { profileId },
      });

      // Create new role assignments
      if (roleIds.length > 0) {
        await tx.profileAccessRole.createMany({
          data: roleIds.map(roleId => ({
            profileId,
            roleId,
            createdBy,
            updatedBy,
          })),
        });
      }
    });

    // Return updated roles
    return await this.getProfileRoles(profileId);
  }
}