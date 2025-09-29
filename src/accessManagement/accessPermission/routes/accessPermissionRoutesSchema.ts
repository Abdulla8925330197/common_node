import { z } from 'zod';
import { GetPermissionSchema, ListPermissionsSchema, PatchPermissionSchema } from '../../accessPermission/schema/permissionSchema';


const PermissionSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  state: z.string(),
  module: z.any().optional(),
  featureGroup: z.any().optional(),
  feature: z.any().optional(),
  action: z.any().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
}).openapi('Permission');

// Permission routes
export const routerListPermissionsSchema = {
  method: 'get' as const,
  path: '/api/v1/access/permissions',
  summary: 'List all permissions',
  tags: ['Access Management - Permissions'],
  request: {
    query: ListPermissionsSchema.shape.query,
  },
  responses: {
    200: {
      description: 'List of permissions',
      content: {
        'application/json': {
          schema: z.object({
            data: z.array(PermissionSchema),
            totalCount: z.number(),
            page: z.number(),
            limit: z.number(),
            totalPages: z.number(),
          }),
        },
      },
    },
  },
};

export const routerGetPermissionSchema = {
  method: 'get' as const,
  path: '/api/v1/access/permissions/{permissionId}',
  summary: 'Get permission by ID',
  tags: ['Access Management - Permissions'],
  request: {
    params: GetPermissionSchema.shape.params,
  },
  responses: {
    200: {
      description: 'Permission details',
      content: {
        'application/json': {
          schema: PermissionSchema,
        },
      },
    },
  },
};

export const routerPatchPermissionSchema = {
  method: 'patch' as const,
  path: '/api/v1/access/permissions/{permissionId}',
  summary: 'Patch permission using JSON Patch',
  tags: ['Access Management - Permissions'],
  request: {
    params: PatchPermissionSchema.shape.params,
    body: {
      content: {
        'application/json-patch+json': {
          schema: PatchPermissionSchema.shape.body,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Permission patched',
      content: {
        'application/json': {
          schema: PermissionSchema,
        },
      },
    },
  },
};
