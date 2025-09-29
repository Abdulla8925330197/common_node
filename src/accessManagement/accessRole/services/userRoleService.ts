import { injectable, inject } from 'inversify';
import { PrismaClient, Prisma } from '@prisma/client';
import * as jsonpatch from 'fast-json-patch';
import { AccessRoleRepository } from '../repositories/accessRoleRepository';
import {
  UserWithRolesDto,
  CreateUserWithRolesDto,
  UsersListResponseDto,
  RoleType,
} from '../dto/accessRole.dto';
import { HttpStatusCode } from 'axios';
import * as bcrypt from 'bcrypt';
import TYPES from '../../../dependencyManager/types';
import ProfileRepository from '../../../profile/repositories/profileRepository';
import { CustomError } from '../../../error/customError';
import { NotFoundError } from '../../../error/notFoundError';
import { JsonPatchHelper } from '../../utils/jsonPatchHelper';
import { DEFAULT_PASSWORD_HASH } from '../../../utils/message';

@injectable()
export class UserRoleService {
  constructor(
    @inject(TYPES.PrismaClient) private prisma: PrismaClient,
    @inject(TYPES.ProfileRepository) private profileRepository: ProfileRepository,
    @inject(TYPES.AccessRoleRepository) private roleRepository: AccessRoleRepository,
  ) {}

  /**
   * List all users with their roles
   */
  async listUsers(options: {
    offset?: number;
    limit?: number;
  }): Promise<UsersListResponseDto> {
    const offset = Number(options.offset) || 0;
    const limit = Number(options.limit) || 10;

    const [profiles, total] = await Promise.all([
      this.prisma.profile.findMany({
        where: {},
        include: {
          profileAccessRoles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                },
              },
            },
          },
          email: {
            where: {
              isActive: true,
            },
            orderBy: {
              createdAt: 'asc',
            },
            take: 1,
          },
        },
        skip: offset,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.profile.count({
        where: {},
      }),
    ]);

    const data: UserWithRolesDto[] = profiles.map((profile: any) => ({
      id: profile.id,
      email: profile.email[0]?.emailAddress || '',
      firstName: profile.firstName,
      lastName: profile.lastName,
      roles: profile.profileAccessRoles.map((pr: any) => ({
        id: pr.role.id,
        name: pr.role.name,
        type: pr.role.type as RoleType,
      })),
    }));

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      totalCount: total,
      offset,
      limit,
      totalPages,
    };
  }

  /**
   * Create a new user with roles
   */
  async createUserWithRoles(
    data: CreateUserWithRolesDto
  ): Promise<UserWithRolesDto> {
    // Check if email already exists
    const existingProfile: any = await this.prisma.profile.findFirst({
      where: {
        email: {
          some: {
            emailAddress: data.email,
            isActive: true,
          },
        },
      },
    });

    if (existingProfile) {
      throw new CustomError(
        'Email already exists',
        HttpStatusCode.BadRequest
      );
    }

    // Validate roles exist
    const roles = await this.roleRepository.prisma.accessRole.findMany({
      where: {
        id: { in: data.roleIds },
      },
    });

    if (roles.length !== data.roleIds.length) {
      throw new CustomError(
        'One or more roles not found',
        HttpStatusCode.BadRequest
      );
    }

    // Hash password if provided, otherwise use default password
    let hashedPassword: string;
    if (data.password) {
      hashedPassword = await bcrypt.hash(data.password, 10);
    } else {
      // Use the default password hash
      hashedPassword = DEFAULT_PASSWORD_HASH;
    }

    // Create user with roles
    const profile: any = await this.prisma.profile.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        password: hashedPassword,
        createdBy: data.createdBy,
        updatedBy: data.updatedBy,
        profileAccessRoles: {
          create: data.roleIds.map(roleId => ({
            roleId,
            createdBy: data.createdBy,
            updatedBy: data.updatedBy,
          })),
        },
        email: {
          create: {
            emailAddress: data.email,
            emailAddressTypeId: 1, // Assuming 1 is the primary email type
            isActive: true,
            correspondance: true, // Default to allowing correspondence
            createdBy: data.createdBy,
            updatedBy: data.updatedBy,
          },
        },
      },
      include: {
        profileAccessRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                type: true,
              },
            },
          },
        },
        email: {
          where: {
            isActive: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
          take: 1,
        },
      },
    });

    return {
      id: profile.id,
      email: profile.email[0]?.emailAddress || '',
      firstName: profile.firstName,
      lastName: profile.lastName,
      roles: profile.profileAccessRoles.map(pr => ({
        id: pr.role.id,
        name: pr.role.name,
        type: pr.role.type as RoleType,
      })),
    };
  }

  /**
   * Patch a user's roles using JSON Patch
   */
  async patchUserRoles(
    userId: number,
    operations: jsonpatch.Operation[],
    updatedBy: number
  ): Promise<UserWithRolesDto> {
    // Get current user with roles
    const currentUser: any = await this.prisma.profile.findFirst({
      where: {
        id: userId,
      },
      include: {
        profileAccessRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                type: true,
              },
            },
          },
        },
        email: {
          where: {
            isActive: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
          take: 1,
        },
      },
    });

    if (!currentUser) {
      throw new NotFoundError('User not found');
    }

    // Sanitize operations
    const sanitizedOperations = JsonPatchHelper.sanitizeOperations(operations);

    // Validate operations against restricted paths
    const restrictedPaths = [
      ...JsonPatchHelper.AUDIT_RESTRICTED_PATHS,
      '/email', // Cannot change email via patch
      '/firstName', // Cannot change firstName via patch
      '/lastName', // Cannot change lastName via patch
      '/password', // Cannot change password via patch
    ];
    
    JsonPatchHelper.validateOperations(sanitizedOperations, restrictedPaths);

    // Create a safe patchable object with only roles
    const patchTarget = {
      roles: currentUser.profileAccessRoles.map(pr => ({
        id: pr.role.id,
        name: pr.role.name,
        type: pr.role.type as RoleType,
      })),
    };

    // Apply patches
    const patchResult = jsonpatch.applyPatch(patchTarget, sanitizedOperations, true);
    
    if (!patchResult.newDocument) {
      throw new CustomError(
        'JSON Patch test operation failed',
        HttpStatusCode.BadRequest
      );
    }

    // Extract role IDs from patched target
    const newRoleIds = patchTarget.roles.map(r => r.id);

    // Validate new roles exist
    const newRoles = await this.roleRepository.prisma.accessRole.findMany({
      where: {
        id: { in: newRoleIds },
      },
    });

    if (newRoles.length !== newRoleIds.length) {
      throw new CustomError(
        'One or more roles not found',
        HttpStatusCode.BadRequest
      );
    }

    // Update user roles in transaction
    await this.prisma.$transaction(async (tx) => {
      // Delete existing roles
      await tx.profileAccessRole.deleteMany({
        where: {
          profileId: userId,
        },
      });

      // Create new role associations
      if (newRoleIds.length > 0) {
        await tx.profileAccessRole.createMany({
          data: newRoleIds.map(roleId => ({
            profileId: userId,
            roleId,
          })),
        });
      }

      // Update user's updatedBy
      await tx.profile.update({
        where: { id: userId },
        data: {
          updatedBy,
          updatedAt: new Date(),
        },
      });
    });

    // Get updated user with roles
    const updatedUser: any = await this.prisma.profile.findFirst({
      where: {
        id: userId,
      },
      include: {
        profileAccessRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                type: true,
              },
            },
          },
        },
        email: {
          where: {
            isActive: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
          take: 1,
        },
      },
    });

    if (!updatedUser) {
      throw new NotFoundError('User not found after update');
    }

    return {
      id: updatedUser.id,
      email: updatedUser.email[0]?.emailAddress || '',
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      roles: updatedUser.profileAccessRoles.map(pr => ({
        id: pr.role.id,
        name: pr.role.name,
        type: pr.role.type as RoleType,
      })),
    };
  }
}