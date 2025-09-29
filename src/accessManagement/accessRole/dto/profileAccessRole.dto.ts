// Profile Access Role DTOs
export interface ProfileAccessRoleDto {
  id: number;
  profileId: number;
  roleId: number;
  role?: {
    id: number;
    name: string;
    type: string;
    state: string;
    description: string;
    createdAt: Date;
    createdBy: number;
    updatedAt: Date;
    updatedBy: number;
    startDate: Date | null;
    endDate: Date | null;
    functionalAreaId: number | null;
    categoryId: number | null;
    retentionPolicy: string | null;
    deletedAt: Date | null;
    deletedBy: number | null;
    functionalArea?: {
      id: number;
      name: string;
      description: string;
    } | null;
    category?: {
      id: number;
      name: string;
    } | null;
  };
}

export interface CreateProfileAccessRoleDto {
  profileId: number;
  roleId: number;
  createdBy: number;
  updatedBy: number;
}

export interface DeleteProfileAccessRoleDto {
  profileId: number;
  roleId: number;
}

export interface ProfileRolesDto {
  profileId: number;
  roles: {
    id: number;
    name?: string;
    type?: string;
    state?: string;
    description?: string;
    createdAt?: Date;
    createdBy?: number;
    updatedAt?: Date;
    updatedBy?: number;
    startDate?: Date | null;
    endDate?: Date | null;
    functionalAreaId?: number | null;
    categoryId?: number | null;
    retentionPolicy?: string | null;
    deletedAt?: Date | null;
    deletedBy?: number | null;
    functionalArea?: {
      id: number;
      name: string;
      description: string;
    } | null;
    category?: {
      id: number;
      name: string;
    } | null;
  }[];
}

export interface PatchProfileRolesDto {
  profileId: number;
  operations: any[]; // JSON Patch operations
}