import { z } from 'zod';

// Enums
const PermissionStateEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);
const PermissionTypeEnum = z.enum(['PREDEFINED', 'CUSTOM']);

// Schema for creating a permission
export const CreatePermissionSchema = z.object({
  body: z.object({
    type: PermissionTypeEnum.optional().default('CUSTOM'),
    name: z.string().min(1).max(255),
    description: z.string().min(1).max(500),
    state: PermissionStateEnum.default('ACTIVE'),
    startDateTime: z.string().datetime().nullable().optional(),
    endDateTime: z.string().datetime().nullable().optional(),
    roleIds: z.array(z.number().int().positive()).optional(),
    permissionGroupIds: z.array(z.number().int().positive()).optional(),
    features: z.array(
      z.object({
        featureId: z.number().int().positive(),
        actionIds: z.array(z.number().int().positive()).min(1),
      })
    ).min(1),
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
          type: z.string().min(1).max(50),
          email: z.string().email(),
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
}).openapi('CreatePermission');

// Schema for updating a permission
export const UpdatePermissionSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().min(1).max(500).optional(),
    startDateTime: z.string().datetime().nullable().optional(),
    endDateTime: z.string().datetime().nullable().optional(),
    roleIds: z.array(z.number().int().positive()).optional(),
    permissionGroupIds: z.array(z.number().int().positive()).optional(),
    features: z.array(
      z.object({
        featureId: z.number().int().positive(),
        actionIds: z.array(z.number().int().positive()).min(1),
      })
    ).optional(),
    state: PermissionStateEnum.optional(),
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
          type: z.string().min(1).max(50),
          email: z.string().email(),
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
    permissionId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('UpdatePermission');

// Schema for listing permissions
export const ListPermissionsSchema = z.object({
  query: z.object({
    type: PermissionTypeEnum.optional(),
    state: PermissionStateEnum.optional(),
    roleId: z
      .string()
      .transform((val) => parseInt(val, 10))
      .optional(),
    permissionGroupId: z
      .string()
      .transform((val) => parseInt(val, 10))
      .optional(),
    includeDeleted: z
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
      .pipe(z.number().int().positive().max(200))
      .default('10')
      .optional(),
  }),
}).openapi('ListPermissions');

// Schema for getting a single permission
export const GetPermissionSchema = z.object({
  params: z.object({
    permissionId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('GetPermission');

// Schema for deleting a permission
export const DeletePermissionSchema = z.object({
  params: z.object({
    permissionId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('DeletePermission');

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

// Schema for patching a permission
export const PatchPermissionSchema = z.object({
  body: z.array(JsonPatchOpSchema).min(1),
  params: z.object({
    permissionId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('PatchPermission');