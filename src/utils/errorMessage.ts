export const ERRORMESSAGE = {
  INVALID_IMAGE_FORMAT: 'Invalid image data format',
  INVALID_FILTER_FORMAT: 'Invalid format for serviceType filter',
  REPOSITORY_ERROR: (error: string) =>
    `Repository Error: ${error || 'Unknown error'}`,

  // Access Module Service Errors
  MODULE_NAME_EXISTS: (name: string) => `Module with name '${name}' already exists`,
  MODULE_URN_EXISTS: (urn: string) => `Module with URN '${urn}' already exists`,
  MODULE_URN_FORMAT: 'Module URN must be lowercase, alphanumeric with hyphens, and dot-separated (e.g., "global-settings.client")',
  PARENT_MODULE_NOT_FOUND: 'Parent module not found',
  PARENT_MODULE_NOT_ACTIVE: (parentName: string, state: string) => `Cannot create child module under parent '${parentName}' because it is ${state}`,
  MAX_NESTING_LEVEL: 'Maximum module nesting level (2) reached. Cannot create child module',
  URN_HIERARCHY: (parentUrn: string) => `Child module URN must start with parent URN: ${parentUrn}.`,
  INVALID_CHILDREN_LAYOUT: (type: string) => `Invalid children display layout type: ${type}. Must be SEGMENT, TAB, or CARD`,
  INVALID_FEATUREGROUP_LAYOUT: (type: string) => `Invalid feature group display layout type: ${type}. Must be SEGMENT, TAB, or CARD`,
  INVALID_PLACEMENTS: (invalid: string, valid: string) => `Invalid placements: ${invalid}. Valid placements are: ${valid}`,
  FAILED_CREATE_MODULE: 'Failed to create module',
  MODULE_NOT_FOUND: 'Module not found',
  INVALID_STATE_TRANSITION: (from: string, to: string) => `Invalid state transition from ${from} to ${to}`,
  CANNOT_ARCHIVE_WITH_ACTIVE_CHILDREN: 'Cannot archive module with active child modules',
  CANNOT_CHANGE_URN_PREDEFINED: 'Cannot change URN of a PREDEFINED module',
  MODULE_CIRCULAR_REFERENCE: 'Circular reference detected',
  MODULE_SELF_PARENT: 'Module cannot be its own parent',
  FAILED_UPDATE_MODULE: 'Failed to update module',
  FAILED_GET_MODULE: 'Failed to get module',
  FAILED_LIST_MODULES: (msg?: string) => `Failed to list modules: ${msg || 'Unknown error'}`,
  FAILED_DELETE_MODULE: 'Failed to delete module',
};
