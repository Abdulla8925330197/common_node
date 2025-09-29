const ACCESS_MANAGEMENT_ROLE = {
  // Repositories
  
  AccessPermissionRepository: Symbol.for('AccessPermissionRepository'),
  AccessRoleRepository: Symbol.for('AccessRoleRepository'),

  // Services
  
  AccessPermissionService: Symbol.for('AccessPermissionService'),
  PermissionHierarchyService: Symbol.for('PermissionHierarchyService'),
  AccessRoleService: Symbol.for('AccessRoleService'),
  UserRoleService: Symbol.for('UserRoleService'),
  ProfileAccessRoleService: Symbol.for('ProfileAccessRoleService'),
  UserMenuHierarchyService: Symbol.for('UserMenuHierarchyService'),
  RoleAlignmentSyncService: Symbol.for('RoleAlignmentSyncService'),

  // Controllers
  
  AccessPermissionController: Symbol.for('AccessPermissionController'),
  AccessRoleController: Symbol.for('AccessRoleController'),
  UserRoleController: Symbol.for('UserRoleController'),
  ProfileAccessRoleController: Symbol.for('ProfileAccessRoleController'),
  UserMenuController: Symbol.for('UserMenuController'),
};

export default ACCESS_MANAGEMENT_ROLE;