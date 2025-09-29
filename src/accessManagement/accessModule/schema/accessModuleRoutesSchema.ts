import { z } from 'zod';
import {
  ListModulesSchema,
  GetModuleSchema,
  CreateModuleSchema,
} from './accessModuleSchema';

export const routerListModulesSchema = {
  method: 'get' as const,
  path: '/api/v1/access/modules',
  summary: 'List all modules',
  tags: ['Access Management - Modules'],
  request: {
    query: ListModulesSchema.shape.query,
  },
  responses: {
    200: {
      description: 'List of modules',
      content: {
        'application/json': {
          schema: z.object({
            data: z.array(z.any()), // Use ModuleSchema in routerAccessManagementSchema.ts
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

export const routerGetModuleSchema = {
  method: 'get' as const,
  path: '/api/v1/access/modules/{moduleId}',
  summary: 'Get module by ID',
  tags: ['Access Management - Modules'],
  request: {
    params: GetModuleSchema.shape.params,
  },
  responses: {
    200: {
      description: 'Module details',
      content: {
        'application/json': {
          schema: z.any(), // Use ModuleSchema in routerAccessManagementSchema.ts
        },
      },
    },
  },
};

export const routerCreateModuleSchema = {
  method: 'post' as const,
  path: '/api/v1/access/modules',
  summary: 'Create a new module',
  tags: ['Access Management - Modules'],
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateModuleSchema.shape.body,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Module created',
      content: {
        'application/json': {
          schema: z.any(), // Use ModuleSchema in routerAccessManagementSchema.ts
        },
      },
    },
  },
};
