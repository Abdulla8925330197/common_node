import { Prisma } from '@prisma/client';
import { Operation } from 'fast-json-patch';
import {
  DisplayLayoutType,
  PlacementType,
} from '../../../accessManagement/accessModule/dto/accessModule.dto';

// Base types
export type FeatureGroupType = 'PRE_DEFINED' | 'CUSTOM';
export type FeatureGroupState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type FeatureDisplayLayoutType =
  | 'SPACE_BETWEEN'
  | 'SPACE_ROUND'
  | 'ACTION_ONLY'
  | 'SPACE_BETWEEN_WITH_ACTION_NAME';
export type ActionDisplayLayoutType = 'STACK' | 'LIST' | 'GRID';

// Request DTOs
export interface CreateFeatureGroupDto {
  moduleId: number;
  name: string;
  description: string;
  state?: FeatureGroupState;
  displayOrder?: number;
  icon?: string;
  parentId?: number;
  displayLayoutType?: DisplayLayoutType;
  displayLayoutModel?: ChildrenDisplayLayoutDisplayModel;
  featureDisplayLayoutType?: FeatureDisplayLayoutType;
  featureDisplayLayoutModel?: ChildrenDisplayLayoutDisplayModel;
  actionDisplayLayoutType?: ActionDisplayLayoutType;
  actionDisplayLayoutModel?: ActionDisplayLayoutModel;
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

export interface ChildrenDisplayLayoutDisplayModel {
  allowSelectAll: boolean;
  expandable: boolean;
  defaultExpanded: boolean;
}

export interface UpdateFeatureGroupDto {
  name?: string;
  description?: string;
  state?: FeatureGroupState;
  displayOrder?: number;
  icon?: string;
  parentId?: number;
  displayLayoutType?: DisplayLayoutType;
  displayLayoutModel?: ChildrenDisplayLayoutDisplayModel;
  featureDisplayLayoutType?: FeatureDisplayLayoutType;
  featureDisplayLayoutModel?: ChildrenDisplayLayoutDisplayModel;
  actionDisplayLayoutType?: ActionDisplayLayoutType;
  actionDisplayLayoutModel?: ActionDisplayLayoutModel;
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

export interface ListFeatureGroupsQueryDto {
  moduleId?: number | number[];
  placements?: PlacementType[];
  state?: FeatureGroupState;
  parentId?: number;
  includeDeleted?: boolean;
  offset?: number;
  limit?: number;
}

// Response DTOs
export interface FeatureGroupDto {
  type: FeatureGroupType;
  id: number;
  name: string;
  urn: string;
  description: string;
  state: FeatureGroupState;
  displayOrder: number;
  icon: string | null;
  path: string | null;
  parent: { id: number } | null;
  children: FeatureGroupDto[];
  features: any[];
  childrenDisplayConfig: {
    layoutType: DisplayLayoutType | null;
    cardConfig?: {
      allowSelectAll: boolean;
      expandable: boolean;
      defaultExpanded: boolean;
    };
  };
  featureDisplayConfig: {
    layoutType: FeatureDisplayLayoutType | null;
  };
  actionDisplayConfig: {
    layoutType: ActionDisplayLayoutType | null;
    data?: Array<{
      name: string;
      description: string;
      helpText: string;
      key: string;
    }>;
  };
  module: {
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

export interface FeatureGroupWithFeaturesDto extends FeatureGroupDto {
  features: Array<{
    id: number;
    name: string;
    description: string;
    state: string;
    displayOrder: number;
    icon: string | null;
    hasActions: boolean;
  }>;
}

export interface FeatureGroupHierarchyNode {
  id: number;
  moduleId: number;
  name: string;
  description: string;
  state: FeatureGroupState;
  displayOrder: number;
  icon: string | null;
  parentId: number | null;
  level: number;
  materializedPath: string | null;
  hasChildren: boolean;
  displayLayoutType: DisplayLayoutType | null;
  displayLayoutModel: ChildrenDisplayLayoutDisplayModel | null;
  featureDisplayLayoutType: DisplayLayoutType | null;
  featureDisplayLayoutModel: ChildrenDisplayLayoutDisplayModel | null;
  actionDisplayLayoutType: DisplayLayoutType | null;
  actionDisplayLayoutModel: ActionDisplayLayoutModel | null;
  placements: { placement: PlacementType }[];
  features?: Array<{
    id: number;
    name: string;
    description: string;
    state: string;
    displayOrder: number;
    icon: string | null;
    hasActions: boolean;
    actions?: Array<{
      id: number;
      name: string;
      description: string;
      state: string;
      displayOrder: number;
    }>;
  }>;
  children?: FeatureGroupHierarchyNode[];
}

export interface FeatureGroupListResponseDto {
  data: FeatureGroupDto[];
  totalCount: number;
  offset?: number;
  limit?: number;
  page?: number;
  totalPages?: number;
}

export interface FeatureGroupHierarchyResponseDto {
  featureGroups: FeatureGroupHierarchyNode[];
  totalCount: number;
}

export interface PatchFeatureGroupDto {
  operations: Operation[];
  updatedBy: number;
}
export interface FeatureGroupWithDetails {
  id: number;
  name: string;
  urn: string;
  state: string;
  moduleId: number;
  parentId: number | null;
  level: number;
  materializedPath: string | null;
  hasChildren: boolean;
  placements: { placement: string }[];
  features: any[];
  [key: string]: any;
}

export type ActionDisplayLayoutModel =
  | ChildrenDisplayLayoutDisplayModel
  | Array<{ name: string; description: string; helpText: string; key: string }>;
