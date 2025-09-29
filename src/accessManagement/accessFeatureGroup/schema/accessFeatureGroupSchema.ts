import { z } from 'zod';

// Enums
const FeatureGroupStateEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);
const DisplayLayoutTypeEnum = z.enum(['SEGMENT', 'TAB', 'CARD']);
const PlacementTypeEnum = z.enum(['GLOBAL_SETTINGS', 'CLIENT_SETTINGS']);

// Schema for creating a feature group
export const CreateFeatureGroupSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    description: z.string().min(1).max(500),
    state: FeatureGroupStateEnum.default('ACTIVE'),
    displayOrder: z.number().int().positive().optional(),
    icon: z.string().max(100).optional(),
    parentId: z.number().int().positive().optional(),
    displayLayoutType: DisplayLayoutTypeEnum.optional(),
    displayLayoutModel: z.record(z.unknown()).optional(),
    featureDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
    featureDisplayLayoutModel: z.record(z.unknown()).optional(),
    actionDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
    actionDisplayLayoutModel: z.record(z.unknown()).optional(),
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
  }),
  params: z.object({
    moduleId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('CreateFeatureGroup');

// Schema for updating a feature group
export const UpdateFeatureGroupSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().min(1).max(500).optional(),
    state: FeatureGroupStateEnum.optional(),
    displayOrder: z.number().int().positive().optional(),
    icon: z.string().max(100).optional(),
    parentId: z.number().int().positive().optional(),
    displayLayoutType: DisplayLayoutTypeEnum.optional(),
    displayLayoutModel: z.record(z.unknown()).optional(),
    featureDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
    featureDisplayLayoutModel: z.record(z.unknown()).optional(),
    actionDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
    actionDisplayLayoutModel: z.record(z.unknown()).optional(),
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
  }),
  params: z.object({
    moduleId: z.string().transform((val) => parseInt(val, 10)),
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('UpdateFeatureGroup');

// Schema for listing feature groups
export const ListFeatureGroupsSchema = z.object({
  query: z.object({
    moduleId: z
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
    state: FeatureGroupStateEnum.optional(),
    parentId: z
      .string()
      .transform((val) => parseInt(val, 10))
      .optional(),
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
}).openapi('ListFeatureGroups');

// Schema for getting a single feature group
export const GetFeatureGroupSchema = z.object({
  params: z.object({
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('GetFeatureGroup');

// Schema for getting feature groups by module
export const GetFeatureGroupsByModuleSchema = z.object({
  params: z.object({
    moduleId: z.string().transform((val) => parseInt(val, 10)),
  }),
  query: z.object({
    placements: z
      .string()
      .transform((val) => val.split(',') as z.infer<typeof PlacementTypeEnum>[])
      .pipe(z.array(PlacementTypeEnum))
      .optional(),
    state: FeatureGroupStateEnum.optional(),
    includeDeleted: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
  }),
}).openapi('GetFeatureGroupsByModule');

// Schema for getting hierarchy
export const GetFeatureGroupHierarchySchema = z.object({
  params: z.object({
    moduleId: z.string().transform((val) => parseInt(val, 10)),
  }),
  query: z.object({
    placements: z
      .string()
      .transform((val) => val.split(',') as z.infer<typeof PlacementTypeEnum>[])
      .pipe(z.array(PlacementTypeEnum))
      .optional(),
  }),
}).openapi('GetFeatureGroupHierarchy');

// Schema for getting a single feature group within a module
export const GetFeatureGroupByModuleSchema = z.object({
  params: z.object({
    moduleId: z.string().transform((val) => parseInt(val, 10)),
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('GetFeatureGroupByModule');

// Schema for getting feature group hierarchy by ID
export const GetFeatureGroupByIdHierarchySchema = z.object({
  params: z.object({
    moduleId: z.string().transform((val) => parseInt(val, 10)),
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('GetFeatureGroupByIdHierarchy');

// Schema for deleting a feature group
export const DeleteFeatureGroupSchema = z.object({
  params: z.object({
    moduleId: z.string().transform((val) => parseInt(val, 10)),
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('DeleteFeatureGroup');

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

// Schema for patching a feature group
export const PatchFeatureGroupSchema = z.object({
  body: z.array(JsonPatchOpSchema).min(1),
  params: z.object({
    featureGroupId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('PatchFeatureGroup');