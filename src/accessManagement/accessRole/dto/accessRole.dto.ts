// Base types
export type RoleState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type RoleType = 'SYSTEM' | 'CUSTOM';
export type AccessType = 'EXTERNAL' | 'INTERNAL';
export type AccessRoleType = AccessType; // Alias for backward compatibility
export type CriteriaType = 'DEFAULT' | 'CONDITIONAL' | 'APPROVAL_BASED';

// Category interfaces
export interface ContractType {
  id: number;
  name: string;
  href: string;
}

export interface CategoryCriterias {
  hasTier: boolean;
  hasClassification: boolean;
  requiresContract: boolean;
  contract_type?: ContractType;
  requires_training: boolean;
}

export interface Category {
  id: number;
  name: string;
  criterias: CategoryCriterias;
}

// Functional Area interface
export interface FunctionalArea {
  id: number;
  name: string;
  description?: string;
}

// Alignment interfaces
export interface AlignmentClient {
  id: number;
  name: string;
  code: string;
}

export interface Alignment {
  id: number;
  type: string;
  status: string;
  startDateTime: string | null;
  endDateTime: string | null;
  client: AlignmentClient | null;
}

// Permission interfaces
export interface SimplePermission {
  id: number;
  name: string;
}

export interface PermissionGroup {
  id: number;
  name: string;
}

// Retention Policy interface
export interface RetentionPolicy {
  duration: number;
  unit: 'DAYS' | 'MONTHS' | 'YEARS';
  archiveAfterExpiry: boolean;
}

// Statistics interface
export interface Statistics {
  totalUsers: number;
  activeUsers: number;
  lastUsed?: Date;
  usageFrequency?: {
    daily: number;
    weekly: number;
    monthly: number;
  };
}

// Change Log interface
export interface ChangeLogEntry {
  timestamp: Date;
  action: string;
  userId: number;
  email: string;
  fullName: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  ipAddress?: string;
  userAgent?: string;
}

// Alias for backward compatibility
export type ChangeLog = ChangeLogEntry;

// Request DTOs
export interface CreateAccessRoleDto {
  name: string;
  description?: string;
  type: AccessType;
  startDate?: string | null;
  endDate?: string | null;
  category?: {
    id: number;
  };
  functionalArea: {
    id: number;
  };
  clients?: any[]; // Optional clients array for backward compatibility
  alignments?: {
    type?: string;
    client: {
      id: number;
      name?: string; // Allow optional name field
    };
  }[];
  permissions?: {
    id: number;
  }[];
  permission_groups?: {
    id: number;
  }[];
  retentionPolicy?: string; // Optional retention policy
  createdBy: number;
  updatedBy: number;
}

export interface UpdateAccessRoleDto {
  name?: string;
  description?: string;
  accessType?: AccessType;
  state?: RoleState;
  startDate?: string;
  endDate?: string;
  categoryId?: number;
  functionalAreaId?: number;
  alignments?: {
    add?: {
      clientId: number;
      startDateTime?: string;
      endDateTime?: string;
      operationType?: string;
      operationStatus?: string;
    }[];
    remove?: number[]; // Alignment IDs to remove
    set?: {
      clientId: number;
      startDateTime?: string;
      endDateTime?: string;
      operationType?: string;
      operationStatus?: string;
    }[]; // Replace all alignments
  };
  permissions?: {
    add?: number[]; // Permission IDs to add
    remove?: number[]; // Permission IDs to remove
    set?: number[]; // Replace all permissions with these IDs
  };
  permissionGroups?: {
    add?: number[]; // Permission Group IDs to add
    remove?: number[]; // Permission Group IDs to remove
    set?: number[]; // Replace all permission groups with these IDs
  };
  retentionPolicy?: RetentionPolicy;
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

export interface ListAccessRolesQueryDto {
  type?: RoleType;
  accessType?: AccessType;
  state?: RoleState;
  categoryId?: number;
  functionalAreaId?: number;
  clientId?: number;
  operationId?: number;
  permissionId?: number;
  includeDeleted?: boolean;
  includePermissions?: boolean;
  includeStatistics?: boolean;
  includeChangeLog?: boolean;
  offset?: number;
  limit?: number;
}

// Response DTOs
export interface AccessRoleDto {
  id: number;
  name: string;
  description: string;
  type: RoleType;
  accessType: AccessType;
  state: RoleState;
  startDate?: string | null;
  endDate?: string | null;
  category?: Category;
  functionalArea?: FunctionalArea;
  alignments: Alignment[];
  permissions: SimplePermission[];
  permissionGroups: PermissionGroup[];
  retentionPolicy?: RetentionPolicy;
  statistics?: Statistics;
  tags: { key: string; value: string }[];
  notifications: { type: string; email: string }[];
  links: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate?: boolean;
  }[];
  changeLog?: {
    createdBy: string | null;
    createdByFullName: string | null;
    createdByEmail: string | null;
    createdDateTime: string | null;
    updatedBy: string | null;
    updatedByFullName: string | null;
    updatedByEmail: string | null;
    updatedDateTime: string | null;
    deletedBy: string | null;
    deletedByFullName: string | null;
    deletedByEmail: string | null;
    deletedDateTime: string | null;
    version: number;
  };
}

// Detailed permission DTO for when full permission details are needed
export interface DetailedPermissionDto {
  id: number;
  name: string;
  module: {
    id: number;
    name: string;
    urn: string;
  };
  featureGroup: {
    id: number;
    name: string;
  };
  feature: {
    id: number;
    name: string;
    urn: string;
  };
  action: {
    id: number;
    name: string;
  };
}

export interface AccessRoleListResponseDto {
  data: AccessRoleDto[];
  totalCount: number;
  offset: number;
  limit: number;
  totalPages: number;
}

// User Role DTOs
export interface UserWithRolesDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: Array<{
    id: number;
    name: string;
    type: RoleType;
    accessType: AccessType;
  }>;
}

export interface CreateUserWithRolesDto {
  email: string;
  firstName: string;
  lastName: string;
  password?: string;
  roleIds: number[];
  createdBy: number;
  updatedBy: number;
}

export interface UsersListResponseDto {
  data: UserWithRolesDto[];
  totalCount: number;
  offset?: number;
  limit?: number;
  totalPages?: number;
}
