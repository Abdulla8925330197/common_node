import { Prisma } from '@prisma/client';

// Base types
export type ModuleState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type ModuleType = 'PRE_DEFINED' | 'CUSTOM';
export type DisplayLayoutType = 'SEGMENT' | 'TAB' | 'CARD';
export type PlacementType = 'GLOBAL_SETTINGS' | 'CLIENT_SETTINGS';

// Request DTOs
export interface CreateModuleDto {
  type: ModuleType;
  name: string;
  urn: string;
  description: string;
  state?: ModuleState;
  displayOrder?: number;
  icon?: string;
  path?: string;
  parentId?: number;
  childrenDisplayLayoutType?: DisplayLayoutType;
  childrenDisplayLayoutModel?: Record<string, any>;
  featureGroupDisplayLayoutType?: DisplayLayoutType;
  featureGroupDisplayLayoutModel?: Record<string, any>;
  placements?: PlacementType[];
  tags?: { key: string; value: string }[];
  notifications?: { type: string; email: string }[];
  links?: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate?: boolean;
  }[];
  createdBy: number;
  updatedBy: number;
}

export interface UpdateModuleDto {
  type?: ModuleType;
  name?: string;
  urn?: string;
  description?: string;
  state?: ModuleState;
  displayOrder?: number;
  icon?: string;
  path?: string;
  parentId?: number;
  childrenDisplayLayoutType?: DisplayLayoutType;
  childrenDisplayLayoutModel?: Record<string, any>;
  featureGroupDisplayLayoutType?: DisplayLayoutType;
  featureGroupDisplayLayoutModel?: Record<string, any>;
  placements?: PlacementType[];
  tags?: { key: string; value: string }[];
  notifications?: { type: string; email: string }[];
  links?: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate?: boolean;
  }[];
  updatedBy: number;
}

export interface ListModulesQueryDto {
  placements?: PlacementType[];
  state?: ModuleState;
  parentId?: number;
  includeDeleted?: boolean;
  offset?: number;
  limit?: number;
}

// Response DTOs
export interface ModuleDto {
  id: number;
  type: ModuleType;
  name: string;
  urn: string;
  description: string;
  state: ModuleState;
  displayOrder: number;
  icon: string | null;
  path: string | null;
  children: ModuleDto[];
  childrenDisplayConfig: {
    layoutType: DisplayLayoutType | null;
    cardConfig?: {
      allowSelectAll: boolean;
      expandable: boolean;
      defaultExpanded: boolean;
    };
  };
  featureGroupDisplayConfig: {
    layoutType: DisplayLayoutType | null;
    cardConfig?: {
      allowSelectAll: boolean;
      expandable: boolean;
      defaultExpanded: boolean;
    };
  };
  placements: string[];
  tags: { key: string; value: string }[];
  notifications: { type: string; emails: string[] }[];
  changeLog: {
    createdBy: number;
    createdDateTime: string;
    updatedBy: number;
    updatedDateTime: string;
    // deletedBy: number | null;
    // deletedDateTime: string | null;
  };
  links: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }[];
}

export interface PlacementDto {
  id: number;
  placement: PlacementType;
}

export interface TagDto {
  id: number;
  key: string;
  value: string;
}

export interface NotificationDto {
  id: number;
  type: string;
  email: string;
}

export interface LinkDto {
  id: number;
  rel: string;
  href: string;
  method: string;
  contentType: string;
  authenticate: boolean;
}

export interface ModuleHierarchyDto {
  id: number;
  type: ModuleType;
  name: string;
  urn: string;
  description: string;
  state: ModuleState;
  displayOrder: number;
  icon: string | null;
  path: string | null;
  level: number;
  hasChildren: boolean;
  placements?: PlacementDto[];
  children: ModuleHierarchyDto[];
}

export interface ModuleListResponseDto {
  modules: ModuleDto[];
  totalCount: number;
  page?: number;
  pageSize?: number;
}

export interface ModuleHierarchyResponseDto {
  modules: ModuleHierarchyDto[];
  totalCount: number;
}
export interface ModuleWithPlacements {
  id: number;
  name: string;
  urn: string;
  state: string;
  parentId: number | null;
  level: number;
  materializedPath: string | null;
  hasChildren: boolean;
  placements: { placement: string }[];
  [key: string]: any;
}

// DTO for module creation input (replaces Prisma.accessModuleCreateInput)
export interface AccessModuleCreateInputDto {
  type: ModuleType;
  name: string;
  urn: string;
  description: string;
  state: ModuleState;
  displayOrder: number;
  icon?: string;
  path?: string;
  childrenDisplayLayoutType?: DisplayLayoutType;
  childrenDisplayLayoutModel?: string | null;
  featureGroupDisplayLayoutType?: DisplayLayoutType;
  featureGroupDisplayLayoutModel?: string | null;
  createdByProfile: { connect: { id: number } };
  updatedByProfile: { connect: { id: number } };
  parent?: { connect: { id: number } };
  accessModulePlacements?: {
    create: Array<{
      placement: string;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
  accessModuleTags?: {
    create: Array<{
      key: string;
      value: string;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
  accessModuleNotifications?: {
    create: Array<{
      type: string;
      email: string;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
  accessModuleLinks?: {
    create: Array<{
      rel: string;
      href: string;
      method: string;
      contentType: string;
      authenticate?: boolean;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
}

// DTO for module update input (replaces Prisma.accessModuleUpdateInput)
export interface AccessModuleUpdateInputDto {
  type?: ModuleType;
  name?: string;
  urn?: string;
  description?: string;
  state?: ModuleState;
  displayOrder?: number;
  icon?: string;
  path?: string;
  childrenDisplayLayoutType?: DisplayLayoutType;
  childrenDisplayLayoutModel?: string | null;
  featureGroupDisplayLayoutType?: DisplayLayoutType;
  featureGroupDisplayLayoutModel?: string | null;
  updatedByProfile: { connect: { id: number } };
  parent?: { connect: { id: number } } | { disconnect: true };
  accessModulePlacements?: {
    create: Array<{
      placement: string;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
  accessModuleTags?: {
    create: Array<{
      key: string;
      value: string;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
  accessModuleNotifications?: {
    create: Array<{
      type: string;
      email: string;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
  accessModuleLinks?: {
    create: Array<{
      rel: string;
      href: string;
      method: string;
      contentType: string;
      authenticate?: boolean;
      createdByProfile: { connect: { id: number } };
      updatedByProfile: { connect: { id: number } };
    }>;
  };
}
