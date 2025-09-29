import { z } from 'zod';
import { ListFeatureGroupsSchema, GetFeatureGroupSchema, PatchFeatureGroupSchema } from './accessFeatureGroupSchema';

export const routerListFeatureGroupsSchema = {
  method: 'get' as const,
  path: '/api/v1/access/featureGroups',
  summary: 'List all feature groups',
  tags: ['Access Management - Feature Groups'],
  request: {
    query: ListFeatureGroupsSchema.shape.query,
  },
  responses: {
    200: {
      description: 'List of feature groups',
      content: {
        'application/json': {
          schema: ListFeatureGroupsSchema
        },
      },
    },
  },
};

export const routerGetFeatureGroupSchema = {
  method: 'get' as const,
  path: '/api/v1/access/featureGroups/{featureGroupId}',
  summary: 'Get feature group by ID',
  tags: ['Access Management - Feature Groups'],
  request: {
    params: GetFeatureGroupSchema.shape.params,
  },
  responses: {
    200: {
      description: 'Feature group details',
      content: {
        'application/json': {
          schema: GetFeatureGroupSchema, // Use FeatureGroupSchema in routerAccessManagementSchema.ts
        },
      },
    },
  },
};

export const routerPatchFeatureGroupSchema = {
  method: 'patch' as const,
  path: '/api/v1/access/featureGroups/{featureGroupId}',
  summary: 'Patch feature group using JSON Patch',
  tags: ['Access Management - Feature Groups'],
  request: {
    params: PatchFeatureGroupSchema.shape.params,
    body: {
      content: {
        'application/json-patch+json': {
          schema: PatchFeatureGroupSchema.shape.body,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Feature group patched',
      content: {
        'application/json': {
          schema: PatchFeatureGroupSchema, // Use FeatureGroupSchema in routerAccessManagementSchema.ts
        },
      },
    },
  },
}; 