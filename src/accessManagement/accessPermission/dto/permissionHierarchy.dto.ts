import { ModuleDto } from '../../../accessManagement/accessModule/dto/accessModule.dto';
import { FeatureGroupDto } from '../../../accessManagement/accessFeatureGroup/dto/accessFeatureGroup.dto';
import { FeatureDto } from '../../../accessManagement/accessFeature/dto/accessFeature.dto';
import { ActionDto } from '../../../accessManagement/accessFeature/dto/accessFeature.dto';

export interface PermissionModuleDto extends ModuleDto {
  children: PermissionModuleDto[];
  featureGroups: PermissionFeatureGroupDto[];
}

export interface PermissionFeatureGroupDto extends FeatureGroupDto {
  children: PermissionFeatureGroupDto[];
  features: PermissionFeatureDto[];
}

export interface PermissionFeatureDto extends FeatureDto {
  actions: ActionDto[];
}

export interface PermissionHierarchyDto {
  id: number;
  type: 'PREDEFINED' | 'CUSTOM';
  name: string;
  description: string;
  state: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  startDateTime: string | null;
  endDateTime: string | null;
  roles: {
    id: number;
    name: string;
  }[];
  permissionGroups: {
    id: number;
    name: string;
  }[];
  clients: {
    id: number;
    name: string;
  }[];
  modules: PermissionModuleDto[];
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