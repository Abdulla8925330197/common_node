const ACCESS_MANAGEMENT_MODULE = {
  // Repositories
  AccessModuleRepository: Symbol.for('AccessModuleRepository'),
  AccessFeatureGroupRepository: Symbol.for('AccessFeatureGroupRepository'),
  AccessFeatureRepository: Symbol.for('AccessFeatureRepository'),
  AccessPermissionRepository: Symbol.for('AccessPermissionRepository'),
  AccessRoleRepository: Symbol.for('AccessRoleRepository'),

  // Services
  ModuleService: Symbol.for('ModuleService'),
  ModuleHierarchyService: Symbol.for('ModuleHierarchyService'),
  FeatureGroupService: Symbol.for('FeatureGroupService'),
  FeatureService: Symbol.for('FeatureService'),
  AccessPermissionService: Symbol.for('AccessPermissionService'),
  PermissionHierarchyService: Symbol.for('PermissionHierarchyService'),
  AccessRoleService: Symbol.for('AccessRoleService'),
  UserRoleService: Symbol.for('UserRoleService'),
  ProfileAccessRoleService: Symbol.for('ProfileAccessRoleService'),
  UserMenuHierarchyService: Symbol.for('UserMenuHierarchyService'),
  RoleAlignmentSyncService: Symbol.for('RoleAlignmentSyncService'),

  // Controllers
  ModuleController: Symbol.for('ModuleController'),
  FeatureGroupController: Symbol.for('FeatureGroupController'),
  FeatureController: Symbol.for('FeatureController'),
  AccessPermissionController: Symbol.for('AccessPermissionController'),
  AccessRoleController: Symbol.for('AccessRoleController'),
  UserRoleController: Symbol.for('UserRoleController'),
  ProfileAccessRoleController: Symbol.for('ProfileAccessRoleController'),
  UserMenuController: Symbol.for('UserMenuController'),
};

export default ACCESS_MANAGEMENT_MODULE;