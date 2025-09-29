import { z } from 'zod';

// Enums
const FeatureStateEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);
const ActionStateEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);
const PlacementTypeEnum = z.enum(['GLOBAL_SETTINGS', 'CLIENT_SETTINGS']);

// Action schemas
const CreateActionSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().min(1).max(500),
  state: ActionStateEnum.default('ACTIVE'),
  displayOrder: z.number().int().positive().optional(),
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
});

// Schema for creating a feature
export const CreateFeatureSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    urn: z.string().min(1).max(255),
    description: z.string().min(1).max(500),
    state: FeatureStateEnum.default('ACTIVE'),
    displayOrder: z.number().int().positive().optional(),
    icon: z.string().max(100).optional(),
    path: z.string().max(500).optional(),
    placements: z.array(PlacementTypeEnum).optional(),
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
    actions: z.array(CreateActionSchema).optional(),
  }),
  params: z.object({
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('CreateFeature');

// Schema for updating a feature
export const UpdateFeatureSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    urn: z.string().min(1).max(255).optional(),
    description: z.string().min(1).max(500).optional(),
    state: FeatureStateEnum.optional(),
    displayOrder: z.number().int().positive().optional(),
    icon: z.string().max(100).optional(),
    path: z.string().max(500).optional(),
    placements: z.array(PlacementTypeEnum).optional(),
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
    actions: z
      .object({
        create: z.array(CreateActionSchema).optional(),
        update: z
          .array(
            z.object({
              id: z.number().int().positive(),
              name: z.string().min(1).max(255).optional(),
              description: z.string().min(1).max(500).optional(),
              state: ActionStateEnum.optional(),
              displayOrder: z.number().int().positive().optional(),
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
          )
          .optional(),
        delete: z.array(z.number().int().positive()).optional(),
      })
      .optional(),
  }),
  params: z.object({
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
    featureId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('UpdateFeature');

// Schema for listing features
export const ListFeaturesSchema = z.object({
  query: z.object({
    featureGroupId: z
      .union([
        z.string().transform((val) => parseInt(val, 10)),
        z
          .string()
          .transform((val) => val.split(',').map((id) => parseInt(id, 10))),
      ])
      .optional(),
    placements: z
      .string()
      .transform((val) => val.split(',') as z.infer<typeof PlacementTypeEnum>[])
      .pipe(z.array(PlacementTypeEnum))
      .optional(),
    state: FeatureStateEnum.optional(),
    includeDeleted: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
      offset: z
      .string()
      .regex(/^[0-9]+$/)
      .transform(Number)
      .optional(),
    limit: z
      .string()
      .regex(/^[0-9]+$/)
      .transform(Number)
      .optional(),
  }),
}).openapi('ListFeatures');

// Schema for getting a single feature
export const GetFeatureSchema = z.object({
  params: z.object({
    featureId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('GetFeature');

// Schema for getting features by feature group
export const GetFeaturesByFeatureGroupSchema = z.object({
  params: z.object({
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
  query: z.object({
    placements: z
      .string()
      .transform((val) => val.split(',') as z.infer<typeof PlacementTypeEnum>[])
      .pipe(z.array(PlacementTypeEnum))
      .optional(),
    state: FeatureStateEnum.optional(),
    includeDeleted: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
  }),
}).openapi('GetFeaturesByFeatureGroup');

// Schema for getting a specific feature within a feature group
export const GetFeatureByFeatureGroupSchema = z.object({
  params: z.object({
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
    featureId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('GetFeatureByFeatureGroup');

// Schema for deleting a feature
export const DeleteFeatureSchema = z.object({
  params: z.object({
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
    featureId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('DeleteFeature');

// Schema for JSON Patch operations
const JsonPatchOpSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.literal('add'),
    path: z.string(),
    value: z.unknown(),
  }),
  z.object({
    op: z.literal('remove'),
    path: z.string(),
  }),
  z.object({
    op: z.literal('replace'),
    path: z.string(),
    value: z.unknown(),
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
    value: z.unknown(),
  }),
]);

// Schema for patching a feature
export const PatchFeatureSchema = z.object({
  body: z.array(JsonPatchOpSchema).min(1),
  params: z.object({
    featureId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('PatchFeature');