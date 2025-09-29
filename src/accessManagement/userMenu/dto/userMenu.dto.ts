// User Menu Hierarchy DTOs

export interface MenuActionDto {
  id: number;
  type: 'PRE_DEFINED' | 'CUSTOM';
  name: string;
  description: string;
  urn: string;
  property: string;
  value: {
    type: string;
    defaultValue: boolean;
  };
  state: 'ENABLED' | 'DISABLED';
  permissionKey: string;
  path: string;
  displayOrder: number;
  required: boolean;
  dependencies: Array<{
    key: string;
    effect: 'ALLOW' | 'DENY';
  }>;
  conflicts: string[];
  tags: Array<{
    key: string;
    value: string;
  }>;
  notifications: Array<{
    type: string;
    emails: string[];
  }>;
  changeLog: {
    createdBy: number;
    createdDateTime: string;
    updatedBy: number;
    updatedDateTime: string;
    deletedBy: number | null;
    deletedDateTime: string | null;
  };
  links: Array<{
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }>;
}

export interface MenuFeatureDto {
  id: number;
  type: 'PRE_DEFINED' | 'CUSTOM';
  name: string;   
  urn: string;
  description: string;
  state: 'ACTIVE' | 'INACTIVE';
  displayOrder: number;
  permissionKey: string;
  icon: string;
  path: string;
  required: boolean;
  supportedActions: MenuActionDto[];
  actionDisplayConfig: {
    layoutType: string;
  };
  featureGroup: {
    id: number;
  };
  placements: string[];
  tags: Array<{
    key: string;
    value: string;
  }>;
  notifications: Array<{
    type: string;
    emails: string[];
  }>;
  changeLog: {
    createdBy: number;
    createdDateTime: string;
    updatedBy: number;
    updatedDateTime: string;
    deletedBy: number | null;
    deletedDateTime: string | null;
  };
  links: Array<{
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }>;
}

export interface MenuFeatureGroupDto {
  type: 'PRE_DEFINED' | 'CUSTOM';
  id: number;
  name: string;
  urn: string;
  description: string;
  state: 'ACTIVE' | 'INACTIVE';
  displayOrder: number;
  icon: string | null;
  path: string | null;
  parent: object;
  children: MenuFeatureGroupDto[];
  features: MenuFeatureDto[];
  childrenDisplayConfig: {
    layoutType: string | null;
  };
  featureDisplayConfig: {
    layoutType: string | null;
  };
  actionDisplayConfig: {
    layoutType: string | null;
  };
  module: {
    id: number;
  };
  placements: string[];
  tags: Array<{
    key: string;
    value: string;
  }>;
  notifications: Array<{
    type: string;
    emails: string[];
  }>;
  changeLog: {
    createdBy: number;
    createdDateTime: string;
    updatedBy: number;
    updatedDateTime: string;
    deletedBy: number | null;
    deletedDateTime: string | null;
  };
  links: Array<{
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }>;
}

export interface MenuModuleDto {
  type: 'PRE_DEFINED' | 'CUSTOM';
  id: number;
  name: string;
  urn: string;
  description: string;
  state: 'ACTIVE' | 'INACTIVE';
  displayOrder: number;
  icon: string;
  path: string;
  children: MenuModuleDto[];
  featureGroups: MenuFeatureGroupDto[];
  childrenDisplayConfig: {
    layoutType: string;
    cardConfig?: {
      allowSelectAll: boolean;
      expandable: boolean;
      defaultExpanded: boolean;
    };
  };
  featureGroupDisplayConfig: {
    layoutType: string;
  };
  featureDisplayConfig: {
    layoutType: string;
  };
  actionDisplayConfig: {
    layoutType: string;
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
  parent?: {
    id: number;
  };
  placements: string[];
  tags: Array<{
    key: string;
    value: string;
  }>;
  notifications: Array<{
    type: string;
    emails: string[];
  }>;
  changeLog: {
    createdBy: number;
    createdDateTime: string;
    updatedBy: number;
    updatedDateTime: string;
    deletedBy: number | null;
    deletedDateTime: string | null;
  };
  links: Array<{
    rel: string;
    href: string;
    method: string;
    contentType: string;
    authenticate: boolean;
  }>;
}

// The API returns an array of modules directly
export type UserMenuHierarchyDto = MenuModuleDto[];