import { z } from 'zod';

// Enums
const RoleStateEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);
const AccessTypeEnum = z.enum(['EXTERNAL', 'INTERNAL']);
const NotificationTypeEnum = z.enum(['ALL', 'EMAIL', 'SMS', 'PUSH']);
const OperationStatusEnum = z.enum([
  'ACTIVE',
  'OVERRIDEN',
  'SYNCING',
  'UNABLE_TO_REACH',
]);
const OperationTypeEnum = z.enum(['ADD', 'UPDATE', 'REMOVE']);

// Schema for creating a role
export const CreateAccessRoleSchema = z
  .object({
    body: z.object({
      name: z.string().min(1).max(255),
      description: z.string().max(500).optional(),
      type: AccessTypeEnum,
      startDate: z.string().datetime().nullable().optional(),
      endDate: z.string().datetime().nullable().optional(),
      category: z
        .object({
          id: z.number().int().positive(),
        })
        .optional(),
      functionalArea: z.object({
        id: z.number().int().positive(),
      }),
      clients: z.array(z.any()).optional(), // Allow clients array for backward compatibility
      alignments: z
        .array(
          z.object({
            type: z.string().default('CLIENT').optional(),
            client: z.object({
              id: z.number().int().positive(),
              name: z.string().optional(), // Allow name field
            }),
          }),
        )
        .optional(),
      permissions: z
        .array(
          z.object({
            id: z.number().int().positive(),
          }),
        )
        .optional(),
      permission_groups: z
        .array(
          z.object({
            id: z.number().int().positive(),
          }),
        )
        .optional(),
      retentionPolicy: z.string().optional(), // Allow retention policy
    }),
  })
  .openapi('CreateAccessRole');

// Schema for updating a role
export const UpdateAccessRoleSchema = z
  .object({
    body: z.object({
      name: z.string().min(1).max(255).optional(),
      description: z.string().min(1).max(500).optional(),
      accessType: AccessTypeEnum.optional(),
      state: RoleStateEnum.optional(),
      startDate: z.string().datetime().nullable().optional(),
      endDate: z.string().datetime().nullable().optional(),
      categoryId: z.number().int().positive().nullable().optional(),
      functionalAreaId: z.number().int().positive().nullable().optional(),
      permissions: z
        .object({
          add: z.array(z.number().int().positive()).optional(),
          remove: z.array(z.number().int().positive()).optional(),
          set: z.array(z.number().int().positive()).optional(),
        })
        .optional(),
      permissionGroups: z
        .object({
          add: z.array(z.number().int().positive()).optional(),
          remove: z.array(z.number().int().positive()).optional(),
          set: z.array(z.number().int().positive()).optional(),
        })
        .optional(),
      alignments: z
        .object({
          add: z
            .array(
              z.object({
                clientId: z.number().int().positive(),
                startDateTime: z.string().datetime().nullable().optional(),
                endDateTime: z.string().datetime().nullable().optional(),
                operationType: OperationTypeEnum.optional(),
                operationStatus: OperationStatusEnum.optional(),
              }),
            )
            .optional(),
          remove: z.array(z.number().int().positive()).optional(),
          set: z
            .array(
              z.object({
                clientId: z.number().int().positive(),
                startDateTime: z.string().datetime().nullable().optional(),
                endDateTime: z.string().datetime().nullable().optional(),
                operationType: OperationTypeEnum.optional(),
                operationStatus: OperationStatusEnum.optional(),
              }),
            )
            .optional(),
        })
        .optional(),
      retentionPolicy: z.string().optional(),
      tags: z
        .array(
          z.object({
            key: z.string().min(1).max(50),
            value: z.string().min(1).max(255),
          }),
        )
        .optional(),
      notifications: z
        .array(
          z.object({
            type: NotificationTypeEnum,
            emails: z.array(z.string().email()).optional(),
          }),
        )
        .optional(),
      links: z
        .array(
          z.object({
            rel: z.string().min(1).max(50),
            href: z.string().url(),
            method: z.string().min(1).max(10),
            contentType: z.string().min(1).max(100),
            authenticate: z.boolean().optional(),
          }),
        )
        .optional(),
    }),
    params: z.object({
      roleId: z.string().transform((val) => parseInt(val, 10)),
    }),
  })
  .openapi('UpdateAccessRole');

// Schema for listing roles
export const ListAccessRolesSchema = z
  .object({
    query: z.object({
      accessType: AccessTypeEnum.optional(),
      type: AccessTypeEnum.optional(), // Backward compatibility
      state: RoleStateEnum.optional(),
      categoryId: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive())
        .optional(),
      functionalAreaId: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive())
        .optional(),
      clientId: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive())
        .optional(),
      operationId: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive())
        .optional(),
      permissionId: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive())
        .optional(),
      includeDeleted: z
        .string()
        .transform((val) => val === 'true')
        .optional(),
      includePermissions: z
        .string()
        .transform((val) => val === 'true')
        .default('true')
        .optional(),
      includeStatistics: z
        .string()
        .transform((val) => val === 'true')
        .optional(),
      includeChangeLog: z
        .string()
        .transform((val) => val === 'true')
        .optional(),
      offset: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().min(0))
        .default('0')
        .optional(),
      limit: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive().max(100))
        .default('10')
        .optional(),
    }),
  })
  .openapi('ListAccessRoles');

// Schema for getting a single role
export const GetAccessRoleSchema = z
  .object({
    params: z.object({
      roleId: z.string().transform((val) => parseInt(val, 10)),
    }),
    query: z.object({
      includePermissions: z
        .string()
        .transform((val) => val === 'true')
        .default('true')
        .optional(),
    }),
  })
  .openapi('GetAccessRole');

// Schema for deleting a role
export const DeleteAccessRoleSchema = z
  .object({
    params: z.object({
      roleId: z.string().transform((val) => parseInt(val, 10)),
    }),
  })
  .openapi('DeleteAccessRole');

// Schema for getting users by role
export const GetUsersByRoleSchema = z
  .object({
    params: z.object({
      roleId: z.string().transform((val) => parseInt(val, 10)),
    }),
    query: z.object({
      offset: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().min(0))
        .default('0')
        .optional(),
      limit: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive().max(100))
        .default('10')
        .optional(),
    }),
  })
  .openapi('GetUsersByRole');

// Schema for listing users
export const ListUsersSchema = z
  .object({
    query: z.object({
      offset: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().min(0))
        .default('0')
        .optional(),
      limit: z
        .string()
        .transform((val) => parseInt(val, 10))
        .pipe(z.number().int().positive().max(100))
        .default('10')
        .optional(),
    }),
  })
  .openapi('ListUsers');

// Schema for creating a user with roles
export const CreateUserWithRolesSchema = z
  .object({
    body: z.object({
      email: z.string().email(),
      firstName: z.string().min(1).max(100),
      lastName: z.string().min(1).max(100),
      password: z.string().min(8).max(100).optional(),
      roleIds: z.array(z.number().int().positive()).min(1),
    }),
  })
  .openapi('CreateUserWithRoles');

// Schema for JSON Patch operations
const JsonPatchOpSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.literal('add'),
    path: z.string(),
    value: z.any(),
  }),
  z.object({
    op: z.literal('remove'),
    path: z.string(),
  }),
  z.object({
    op: z.literal('replace'),
    path: z.string(),
    value: z.any(),
  }),
  z.object({
    op: z.literal('move'),
    from: z.string(),
    path: z.string(),
  }),
  z.object({
    op: z.literal('copy'),
    from: z.string(),
    path: z.string(),
  }),
  z.object({
    op: z.literal('test'),
    path: z.string(),
    value: z.any(),
  }),
]);

// Schema for patching a role
export const PatchAccessRoleSchema = z
  .object({
    body: z.array(JsonPatchOpSchema).min(1),
    params: z.object({
      roleId: z.string().transform((val) => parseInt(val, 10)),
    }),
  })
  .openapi('PatchAccessRole');

// Schema for patching a user (roles only)
export const PatchUserRolesSchema = z
  .object({
    body: z.array(JsonPatchOpSchema).min(1),
  })
  .openapi('PatchUserRoles');
