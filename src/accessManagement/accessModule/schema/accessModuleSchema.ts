import { z } from 'zod';

// Enums
export const ModuleStateEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);
export const ModuleTypeEnum = z.enum(['PRE_DEFINED', 'CUSTOM']);
export const DisplayLayoutTypeEnum = z.enum(['SEGMENT', 'TAB', 'CARD']);
export const PlacementTypeEnum = z.enum(['GLOBAL_SETTINGS', 'CLIENT_SETTINGS']);

// Shared schemas
const TagSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.string().min(1).max(255),
});

const NotificationSchema = z.object({
  type: z.string().min(1).max(50),
  email: z.string().email().max(255),
});

const LinkSchema = z.object({
  rel: z.string().min(1).max(100),
  href: z.string().min(1).max(500),
  method: z.string().min(1).max(10),
  contentType: z.string().min(1).max(100),
  authenticate: z.boolean().optional().default(true),
});

// Request validation schemas
export const CreateModuleSchema = z
  .object({
    body: z.object({
      type: ModuleTypeEnum.default('CUSTOM'),
      name: z.string().min(1).max(255),
      urn: z.string().min(1).max(500),
      description: z.string().max(1000),
      state: ModuleStateEnum.optional().default('ACTIVE'),
      displayOrder: z.number().int().positive().optional().default(1),
      icon: z.string().max(100).optional(),
      path: z.string().max(500).optional(),
      parentId: z.number().int().positive().optional(),
      childrenDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
      childrenDisplayLayoutModel: z.record(z.any()).optional(),
      featureGroupDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
      featureGroupDisplayLayoutModel: z.record(z.any()).optional(),
      placements: z.array(PlacementTypeEnum).optional(),
      tags: z.array(TagSchema).optional(),
      notifications: z.array(NotificationSchema).optional(),
      links: z.array(LinkSchema).optional(),
    }),
  })
  .openapi('CreateModule');

export const UpdateModuleSchema = z
  .object({
    params: z.object({
      id: z.string().regex(/^\d+$/).transform(Number),
    }),
    body: z.object({
      type: ModuleTypeEnum.optional(),
      name: z.string().min(1).max(255).optional(),
      urn: z.string().min(1).max(500).optional(),
      description: z.string().max(1000).optional(),
      state: ModuleStateEnum.optional(),
      displayOrder: z.number().int().positive().optional(),
      icon: z.string().max(100).optional(),
      path: z.string().max(500).optional(),
      parentId: z.number().int().positive().optional(),
      childrenDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
      childrenDisplayLayoutModel: z.record(z.any()).optional(),
      featureGroupDisplayLayoutType: DisplayLayoutTypeEnum.optional(),
      featureGroupDisplayLayoutModel: z.record(z.any()).optional(),
      placements: z.array(PlacementTypeEnum).optional(),
      tags: z.array(TagSchema).optional(),
      notifications: z.array(NotificationSchema).optional(),
      links: z.array(LinkSchema).optional(),
    }),
  })
  .openapi('UpdateModule');

export const GetModuleSchema = z
  .object({
    params: z.object({
      id: z.string().regex(/^\d+$/).transform(Number),
    }),
  })
  .openapi('GetModule');

export const ListModulesSchema = z
  .object({
    query: z.object({
      placements: z
        .string()
        .optional()
        .transform((val) => (val ? val.split(',') : undefined))
        .pipe(z.array(PlacementTypeEnum).optional()),
      state: ModuleStateEnum.optional(),
      parentId: z.string().regex(/^\d+$/).transform(Number).optional(),
      includeDeleted: z
        .string()
        .toLowerCase()
        .transform((val) => val === 'true')
        .optional(),
      offset: z.string().regex(/^\d+$/).transform(Number).optional(),
      limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    }),
  })
  .openapi('ListModules');

export const GetModuleHierarchySchema = z
  .object({
    query: z.object({
      placements: z
        .string()
        .optional()
        .transform((val) => (val ? val.split(',') : undefined))
        .pipe(z.array(PlacementTypeEnum).optional()),
    }),
  })
  .openapi('GetModuleHierarchy');

export const GetModuleByIdHierarchySchema = z
  .object({
    params: z.object({
      id: z.string().regex(/^\d+$/).transform(Number),
    }),
    query: z.object({
      placements: z
        .string()
        .optional()
        .transform((val) => (val ? val.split(',') : undefined))
        .pipe(z.array(PlacementTypeEnum).optional()),
    }),
  })
  .openapi('GetModuleByIdHierarchy');

// Type exports
export type CreateModuleInput = z.infer<typeof CreateModuleSchema>;
export type UpdateModuleInput = z.infer<typeof UpdateModuleSchema>;
export type GetModuleInput = z.infer<typeof GetModuleSchema>;
export type ListModulesInput = z.infer<typeof ListModulesSchema>;
export type GetModuleHierarchyInput = z.infer<typeof GetModuleHierarchySchema>;
export type GetModuleByIdHierarchyInput = z.infer<
  typeof GetModuleByIdHierarchySchema
>;
