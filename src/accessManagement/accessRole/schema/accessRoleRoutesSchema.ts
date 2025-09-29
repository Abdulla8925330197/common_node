import { z } from 'zod';
import { ListAccessRolesSchema, GetAccessRoleSchema, CreateAccessRoleSchema, UpdateAccessRoleSchema, PatchAccessRoleSchema, DeleteAccessRoleSchema, GetUsersByRoleSchema } from './accessRoleSchema';
import { ListUsersSchema, CreateUserWithRolesSchema, PatchUserRolesSchema } from './accessRoleSchema';


const AccessRoleSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  type: z.string(),
  state: z.string(),
  permissions: z.array(z.any()).optional(),
  permissionCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
}).openapi('AccessRole');

// Role routes
export const routerListRolesSchema = {
  method: 'get' as const,
  path: '/api/v1/access/roles',
  summary: 'List all roles',
  tags: ['Access Management - Roles'],
  request: {
    query: ListAccessRolesSchema.shape.query,
  },
  responses: {
    200: {
      description: 'List of roles',
      content: {
        'application/json': {
          schema: z.object({
            data: z.array(AccessRoleSchema),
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

export const routerGetRoleSchema = {
  method: 'get' as const,
  path: '/api/v1/access/roles/{roleId}',
  summary: 'Get role by ID',
  tags: ['Access Management - Roles'],
  request: {
    params: GetAccessRoleSchema.shape.params,
    query: GetAccessRoleSchema.shape.query,
  },
  responses: {
    200: {
      description: 'Role details',
      content: {
        'application/json': {
          schema: AccessRoleSchema,
        },
      },
    },
  },
};

export const routerPatchRoleSchema = {
  method: 'patch' as const,
  path: '/api/v1/access/roles/{roleId}',
  summary: 'Patch role using JSON Patch',
  tags: ['Access Management - Roles'],
  request: {
    params: PatchAccessRoleSchema.shape.params,
    body: {
      content: {
        'application/json-patch+json': {
          schema: PatchAccessRoleSchema.shape.body,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Role patched',
      content: {
        'application/json': {
          schema: AccessRoleSchema,
        },
      },
    },
  },
};

// User routes
export const routerListUsersSchema = {
  method: 'get' as const,
  path: '/api/v1/access/users',
  summary: 'List all users with roles',
  tags: ['Access Management - Users'],
  request: {
    query: ListUsersSchema.shape.query,
  },
  responses: {
    200: {
      description: 'List of users',
      content: {
        'application/json': {
          schema: z.object({
            data: z.array(z.object({
              id: z.number(),
              email: z.string(),
              firstName: z.string(),
              lastName: z.string(),
              roles: z.array(z.object({
                id: z.number(),
                name: z.string(),
                type: z.string(),
              })),
            })),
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

export const routerCreateUserSchema = {
  method: 'post' as const,
  path: '/api/v1/access/users',
  summary: 'Create user with roles',
  tags: ['Access Management - Users'],
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateUserWithRolesSchema.shape.body,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'User created',
      content: {
        'application/json': {
          schema: z.object({
            id: z.number(),
            email: z.string(),
            firstName: z.string(),
            lastName: z.string(),
            roles: z.array(z.object({
              id: z.number(),
              name: z.string(),
              type: z.string(),
            })),
          }),
        },
      },
    },
  },
};

export const routerPatchUserRolesSchema = {
  method: 'patch' as const,
  path: '/api/v1/access/users',
  summary: 'Patch current user roles using JSON Patch',
  tags: ['Access Management - Users'],
  request: {
    body: {
      content: {
        'application/json-patch+json': {
          schema: PatchUserRolesSchema.shape.body,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'User roles patched',
      content: {
        'application/json': {
          schema: z.object({
            id: z.number(),
            email: z.string(),
            firstName: z.string(),
            lastName: z.string(),
            roles: z.array(z.object({
              id: z.number(),
              name: z.string(),
              type: z.string(),
            })),
          }),
        },
      },
    },
  },
};

// Menu Hierarchy route
export const routerGetUserMenuHierarchySchema = {
  method: 'get' as const,
  path: '/api/v1/access/users/{userId}/menus/hierarchy',
  summary: 'Get user menu hierarchy',
  tags: ['Access Management - Menus'],
  request: {
    params: z.object({
      userId: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      description: 'User menu hierarchy',
      content: {
        'application/json': {
          schema: z.object({
            modules: z.array(z.object({
              id: z.number(),
              name: z.string(),
              urn: z.string(),
              description: z.string(),
              displayOrder: z.number(),
              icon: z.string().nullable(),
              path: z.string().nullable(),
              level: z.number(),
              hasChildren: z.boolean(),
              children: z.array(z.any()),
              featureGroups: z.array(z.object({
                id: z.number(),
                name: z.string(),
                urn: z.string(),
                description: z.string(),
                displayOrder: z.number(),
                icon: z.string().nullable(),
                path: z.string().nullable(),
                features: z.array(z.object({
                  id: z.number(),
                  name: z.string(),
                  urn: z.string(),
                  description: z.string(),
                  displayOrder: z.number(),
                  icon: z.string().nullable(),
                  path: z.string().nullable(),
                  actions: z.array(z.object({
                    id: z.number(),
                    name: z.string(),
                    urn: z.string(),
                    description: z.string(),
                    displayOrder: z.number(),
                  })),
                })),
              })),
            })),
          }),
        },
      },
    },
  },
};
