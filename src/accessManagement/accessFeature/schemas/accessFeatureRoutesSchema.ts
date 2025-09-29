import { z } from 'zod';
import { ListFeaturesSchema, GetFeatureSchema, PatchFeatureSchema } from './accessFeatureSchema';

export const routerListFeaturesSchema = {
  method: 'get' as const,
  path: '/api/v1/access/features',
  summary: 'List all features',
  tags: ['Access Management - Features'],
  request: {
    query: ListFeaturesSchema.shape.query,
  },
  responses: {
    200: {
      description: 'List of features',
      content: {
        'application/json': {
          schema: ListFeaturesSchema
        },
      },
    },
  },
};

export const routerGetFeatureSchema = {
  method: 'get' as const,
  path: '/api/v1/access/features/{featureId}',
  summary: 'Get feature by ID',
  tags: ['Access Management - Features'],
  request: {
    params: GetFeatureSchema.shape.params,
  },
  responses: {
    200: {
      description: 'Feature details',
      content: {
        'application/json': {
          schema: GetFeatureSchema,
        },
      },
    },
  },
};

export const routerPatchFeatureSchema = {
  method: 'patch' as const,
  path: '/api/v1/access/features/{featureId}',
  summary: 'Patch feature using JSON Patch',
  tags: ['Access Management - Features'],
  request: {
    params: PatchFeatureSchema.shape.params,
    body: {
      content: {
        'application/json-patch+json': {
          schema: PatchFeatureSchema.shape.body,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Feature patched',
      content: {
        'application/json': {
          schema: PatchFeatureSchema, // Use FeatureSchema in routerAccessManagementSchema.ts
        },
      },
    },
  },
}; 