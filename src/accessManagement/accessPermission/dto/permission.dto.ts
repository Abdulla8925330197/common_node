// Base types
export type PermissionType = 'PREDEFINED' | 'CUSTOM';
export type PermissionState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

// Request DTOs
export interface CreatePermissionDto {
  type?: PermissionType;
  name: string;
  description: string;
  state?: PermissionState;
  startDateTime?: string;
  endDateTime?: string;
  roleIds?: number[];
  permissionGroupIds?: number[];
  features: {
    featureId: number;
    actionIds: number[];
  }[];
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

export interface UpdatePermissionDto {
  name?: string;
  description?: string;
  state?: PermissionState;
  startDateTime?: string;
  endDateTime?: string;
  roleIds?: number[];
  permissionGroupIds?: number[];
  features?: {
    featureId: number;
    actionIds: number[];
  }[];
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

export interface ListPermissionsQueryDto {
  type?: PermissionType;
  state?: PermissionState;
  roleId?: number;
  permissionGroupId?: number;
  includeDeleted?: boolean;
  offset?: number;
  limit?: number;
}

// Response DTOs
export interface PermissionFeatureActionDto {
  id: number;
  urn: string;
  name: string;
}

export interface PermissionFeatureDto {
  id: number;
  actions: PermissionFeatureActionDto[];
}

export interface PermissionDto {
  id: number;
  type: PermissionType;
  name: string;
  description: string;
  state: PermissionState;
  startDateTime: string | null;
  endDateTime: string | null;
  roles: {
    id: number;
    name: string;
  }[];
  roleIds: number[];
  permissionGroups: {
    id: number;
    name: string;
  }[];
  features: PermissionFeatureDto[];
  tags: { key: string; value: string }[];
  notifications: {
    type: string;
    emails: string[];
  }[];
  changeLog: {
    createdBy: string | null;
    createdByFullName: string | null;
    createdByEmail: string | null;
    createdDateTime: string;
    updatedBy: string | null;
    updatedByFullName: string | null;
    updatedByEmail: string | null;
    updatedDateTime: string;
    deletedBy: string | null;
    deletedByFullName: string | null;
    deletedByEmail: string | null;
    deletedDateTime: string | null;
    version: number;
  };
  links: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate?: boolean;
  }[];
}

export interface PermissionListResponseDto {
  data: PermissionDto[];
  totalCount: number;
  offset: number;
  limit: number;
  totalPages: number;
}