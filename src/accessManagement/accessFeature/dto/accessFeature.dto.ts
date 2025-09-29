// import { PlacementType } from '../module.dto';
import { Operation } from 'fast-json-patch';
import { PlacementType } from '../../../accessManagement/accessModule/dto/accessModule.dto';

// Base types
export type FeatureType = 'PRE_DEFINED' | 'CUSTOM';
export type FeatureState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type ActionState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type ActionDisplayLayoutType = 'NAMED' | 'NO_NAME' | 'STACKED' | 'INLINE';

// Value type for actions
export interface ActionValueType {
  type: 'BOOLEAN' | 'STRING' | 'NUMBER';
  defaultValue: boolean | string | number;
}

// Dependencies and conflicts
export interface ActionDependency {
  key: string;
  effect: 'ALLOW' | 'DENY';
}

// Action DTOs (always embedded in features)
export interface ActionDto {
  id: number;
  type: FeatureType;
  name: string;
  description: string;
  urn: string;
  property: string;
  value: ActionValueType;
  state: 'ENABLED' | 'DISABLED';
  permissionKey: string;
  path: string;
  displayOrder: number;
  required: boolean;
  dependencies: ActionDependency[];
  conflicts: string[];
  tags: { key: string; value: string }[];
  notifications: { type: string; emails: string[] }[];
  changeLog: {
    createdBy: number;
    createdDateTime: string;
    updatedBy: number;
    updatedDateTime: string;
  };
  links: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }[];
}

export interface CreateActionDto {
  name: string;
  description: string;
  property?: string;
  valueType?: 'BOOLEAN' | 'STRING' | 'NUMBER';
  defaultValue?: boolean | string | number;
  state?: 'ENABLED' | 'DISABLED';
  path?: string;
  displayOrder?: number;
  required?: boolean;
  dependencies?: ActionDependency[];
  conflicts?: string[];
  tags?: { key: string; value: string }[];
  notifications?: { type: string; email: string }[];
  links?: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate?: boolean;
  }[];
}

// Feature DTOs
export interface CreateFeatureDto {
  featureGroupId: number;
  name: string;
  urn: string;
  description: string;
  state?: FeatureState;
  displayOrder?: number;
  permissionKey?: string;
  icon?: string;
  path?: string;
  required?: boolean;
  actionDisplayLayoutType?: ActionDisplayLayoutType;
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
  actions?: CreateActionDto[]; // Actions are created along with feature
  createdBy: number;
  updatedBy: number;
}

export interface UpdateFeatureDto {
  name?: string;
  urn?: string;
  description?: string;
  state?: FeatureState;
  displayOrder?: number;
  permissionKey?: string;
  icon?: string;
  path?: string;
  required?: boolean;
  actionDisplayLayoutType?: ActionDisplayLayoutType;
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
  actions?: {
    create?: CreateActionDto[];
    update?: Array<{ id: number } & Partial<CreateActionDto>>;
    delete?: number[]; // Action IDs to delete
  };
  updatedBy: number;
}

export interface ListFeaturesQueryDto {
  featureGroupId?: number | number[];
  placements?: PlacementType[];
  state?: FeatureState;
  includeDeleted?: boolean;
  offset?: number;
  limit?: number;
}

export interface FeatureDto {
  id: number;
  type: FeatureType;
  name: string;
  urn: string;
  description: string;
  state: FeatureState;
  displayOrder: number;
  permissionKey: string;
  icon: string | null;
  path: string | null;
  required: boolean;
  supportedActions: ActionDto[];
  actionDisplayConfig: {
    layoutType: ActionDisplayLayoutType;
  };
  featureGroup: {
    id: number;
  };
  placements: PlacementType[];
  tags: { key: string; value: string }[];
  notifications: { type: string; emails: string[] }[];
  changeLog: {
    createdBy: number;
    createdDateTime: string;
    updatedBy: number;
    updatedDateTime: string;
  };
  links: {
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }[];
}

export interface FeatureListResponseDto {
  data: FeatureDto[];
  totalCount: number;
  offset?: number;
  limit?: number;
  page?: number;
  totalPages?: number;
}

export interface FeatureWithGroupDto extends FeatureDto {
  featureGroup: {
    id: number;
    name: string;
    moduleId: number;
    module: {
      id: number;
      name: string;
      urn: string;
    };
  };
}

export interface PatchFeatureDto {
  operations: Operation[];
  updatedBy: number;
}

export type { PlacementType };