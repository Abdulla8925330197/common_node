import { z } from 'zod';

// Schema for patching profile roles
const JsonPatchOpSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.literal('add'),
    path: z.string().regex(/^\/roles\/-$/), // Must be /roles/-
    value: z.object({
      id: z.number().int().positive(),
    }),
  }),
  z.object({
    op: z.literal('remove'),
    path: z.string().regex(/^\/roles\/\d+$/), // Must be /roles/{index}
  }),
  z.object({
    op: z.literal('replace'),
    path: z.string().regex(/^\/roles$/), // Must be /roles
    value: z.array(
      z.object({
        id: z.number().int().positive(),
      })
    ),
  }),
]);

export const PatchProfileRolesSchema = z.object({
  body: z.array(JsonPatchOpSchema).min(1),
  params: z.object({
    profileId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('PatchProfileRoles');

// Schema for getting profile roles
export const GetProfileRolesSchema = z.object({
  params: z.object({
    profileId: z.string().transform((val) => parseInt(val, 10)),
  }),
}).openapi('GetProfileRoles');