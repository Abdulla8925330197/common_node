import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

async function main() {
  try {
    logger.info('Seeding Complete Access Management: Feature Groups, Features, and Actions...');

    // 1. Ensure system profile exists (id = 1)
    const systemProfile = await prisma.profile.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        firstName: 'System',
        lastName: 'Administrator',
        identityId: 'system@example.com',
      },
    });
    logger.info('System profile ensured');

    // 3. Get module references
    const ClientSettingsPermissionsModuleId = await prisma.accessModule.findUnique({ 
      where: { urn: 'client-settings.permissions' } 
    });
    if (!ClientSettingsPermissionsModuleId) throw new Error('Permission Management module not found');    

    // === PERMISSION MANAGEMENT SETUP ===
    logger.info('Creating Permission Management feature groups...');

    // Root feature groups for Permission Management
    const permUserRootFG = await prisma.accessFeatureGroup.upsert({
  where: { urn: 'client-settings.permissions:owned-by-user' },
  update: {}, // update removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Owned by - User',
    urn: 'client-settings.permissions:owned-by-user',
    description: 'Permissions for user-owned items',
    state: 'ACTIVE',
    displayOrder: 1,
    icon: 'user',
    path: '/permissions/user-owned',
    moduleId: ClientSettingsPermissionsModuleId.id,
    parentId: null,
    level: 0,
    hasChildren: true,
    childrenDisplayLayoutType: 'CARD',
    childrenDisplayLayoutModel: JSON.stringify({
      allowSelectAll: true,
      expandable: false,
      defaultExpanded: false,
    }),
  },
});

    const permOthersRootFG = await prisma.accessFeatureGroup.upsert({
  where: { urn: 'client-settings.permissions:owned-by-others' },
  update: {}, // update removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Owned by - Others',
    urn: 'client-settings.permissions:owned-by-others',
    description: 'Permissions for others-owned items',
    state: 'ACTIVE',
    displayOrder: 2,
    icon: 'others',
    path: '/permissions/others-owned',
    moduleId: ClientSettingsPermissionsModuleId.id,
    parentId: null,
    level: 0,
    hasChildren: true,
    childrenDisplayLayoutType: 'CARD',
    childrenDisplayLayoutModel: JSON.stringify({
      allowSelectAll: true,
      expandable: false,
      defaultExpanded: false,
    }),
  },
});


    // Child feature groups for Permission Management
   const permUserCoreFG = await prisma.accessFeatureGroup.upsert({
  where: { urn: 'client-settings.permissions:user-core-feature-permissions' },
  update: {}, // No update as requested
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Core Feature Permissions',
    urn: 'client-settings.permissions:user-core-feature-permissions',
    description: 'Core permissions for user-owned permissions',
    state: 'ACTIVE',
    displayOrder: 1,
    moduleId: ClientSettingsPermissionsModuleId.id,
    parentId: permUserRootFG.id,
    level: 1,
    hasChildren: false,
    featureDisplayLayoutType: 'ACTION_ONLY',
  },
});


    const permUserOtherFG = await prisma.accessFeatureGroup.upsert({
  where: { urn: 'client-settings.permissions:user-other-permissions' },
  update: {}, // No update block
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Other Permissions',
    urn: 'client-settings.permissions:user-other-permissions',
    description: 'Miscellaneous permissions for user-owned permissions',
    state: 'ACTIVE',
    displayOrder: 2,
    moduleId: ClientSettingsPermissionsModuleId.id,
    parentId: permUserRootFG.id,
    level: 1,
    hasChildren: false,
    featureDisplayLayoutType: 'SPACE_ROUND',
  },
});


   const permOthersCoreFG = await prisma.accessFeatureGroup.upsert({
  where: { urn: 'client-settings.permissions:others-core-feature-permissions' },
  update: {},
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Core Feature Permissions',
    urn: 'client-settings.permissions:others-core-feature-permissions',
    description: 'Core permissions for others-owned permissions',
    state: 'ACTIVE',
    displayOrder: 1,
    moduleId: ClientSettingsPermissionsModuleId.id,
    parentId: permOthersRootFG.id,
    level: 1,
    hasChildren: false,
    featureDisplayLayoutType: 'ACTION_ONLY',
  },
});

    const permOthersOtherFG = await prisma.accessFeatureGroup.upsert({
      where: { urn: 'client-settings.permissions:others-other-permissions' },
      update: {
        updatedAt: new Date(),
        updatedBy: 1,
        name: 'Other Permissions',
        description: 'Miscellaneous permissions for others-owned permissions',
        state: 'ACTIVE',
        displayOrder: 2,
        parentId: permOthersRootFG.id,
        hasChildren: false,
        featureDisplayLayoutType: 'SPACE_ROUND',
      },
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Other Permissions',
        urn: 'client-settings.permissions:others-other-permissions',
        description: 'Miscellaneous permissions for others-owned permissions',
        state: 'ACTIVE',
        displayOrder: 2,
        moduleId: ClientSettingsPermissionsModuleId.id,
        parentId: permOthersRootFG.id,
        level: 1,
        hasChildren: false,
        featureDisplayLayoutType: 'SPACE_ROUND',
      },
    });

    // === PERMISSION MANAGEMENT FEATURES & ACTIONS ===
    logger.info('Creating Permission Management features and actions...');

    // User Permissions Feature
    const userPermissionsFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:user-core-feature-permissions.permissions' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Permissions',
    urn: 'client-settings.permissions:user-core-feature-permissions.permissions',
    description: 'Manage permissions owned by user',
    state: 'ACTIVE',
    displayOrder: 1,
    permissionKey: 'permissions.user-owned.permissions',
    icon: 'lock',
    path: '/permissions/user-owned/permissions',
    required: false,
    featureGroupId: permUserCoreFG.id,
    actionDisplayLayoutType: 'ACTION_ONLY',
  },
});


    // Others Permissions Feature
    const othersPermissionsFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:others-core-feature-permissions.permissions' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Permissions',
    urn: 'client-settings.permissions:others-core-feature-permissions.permissions',
    description: 'Manage permissions owned by others',
    state: 'ACTIVE',
    displayOrder: 1,
    permissionKey: 'permission.others-owned.permissions', // Kept as-is from your create block
    icon: 'lock',
    path: '/permissions/others-owned/permissions',
    required: false,
    featureGroupId: permOthersCoreFG.id,
    actionDisplayLayoutType: 'ACTION_ONLY',
  },
});


    // Permission Management Core Actions - User Owned
   await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:user-core-feature-permissions.permissions.add' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Add',
    description: 'Add new permission',
    urn: 'client-settings.permissions:user-core-feature-permissions.permissions.add',
    property: 'add',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.user-owned.permissions.add',
    path: '/permissions/user-owned/permissions/add',
    displayOrder: 1,
    required: false,
    featureId: userPermissionsFeature.id,
  },
});


    await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:user-core-feature-permissions.permissions.view' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'View',
    description: 'View permission',
    urn: 'client-settings.permissions:user-core-feature-permissions.permissions.view',
    property: 'view',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.user-owned.permissions.view', // corrected from 'permissions-.usr-owned...'
    path: '/permissions/user-owned/permissions/view',
    displayOrder: 2,
    required: false,
    featureId: userPermissionsFeature.id,
  },
});


    await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:user-core-feature-permissions.permissions.edit' },
  update: {}, // update removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Edit',
    description: 'Edit permission',
    urn: 'client-settings.permissions:user-core-feature-permissions.permissions.edit',
    property: 'edit',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.user-owned.permissions.edit',
    path: '/permissions/user-owned/permissions/edit',
    displayOrder: 3,
    required: false,
    featureId: userPermissionsFeature.id,
  },
});

await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:user-core-feature-permissions.permissions.delete' },
  update: {}, // update removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Delete',
    description: 'Delete permission',
    urn: 'client-settings.permissions:user-core-feature-permissions.permissions.delete',
    property: 'delete',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.user-owned.permissions.delete',
    path: '/permissions/user-owned/permissions/delete',
    displayOrder: 4,
    required: false,
    featureId: userPermissionsFeature.id,
  },
});


    // Permission Management Core Actions - Others Owned (no Add action)
    await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:others-core-feature-permissions.permissions.view' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'View',
    description: 'View permission',
    urn: 'client-settings.permissions:others-core-feature-permissions.permissions.view',
    property: 'view',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.others-owned.permissions.view',
    path: '/permissions/others-owned/permissions/view',
    displayOrder: 2,
    required: false,
    featureId: othersPermissionsFeature.id,
  },
});

await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:others-core-feature-permissions.permissions.edit' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Edit',
    description: 'Edit permission',
    urn: 'client-settings.permissions:others-core-feature-permissions.permissions.edit',
    property: 'edit',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.others-owned.permissions.edit',
    path: '/permissions/others-owned/permissions/edit',
    displayOrder: 3,
    required: false,
    featureId: othersPermissionsFeature.id,
  },
});

    await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:others-core-feature-permissions.permissions.delete' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Delete',
    description: 'Delete permission',
    urn: 'client-settings.permissions:others-core-feature-permissions.permissions.delete',
    property: 'delete',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.others-owned.permissions.delete', // ✅ fixed typo: was 'permission.others-owned...'
    path: '/permissions/others-owned/permissions/delete',
    displayOrder: 4,
    required: false,
    featureId: othersPermissionsFeature.id,
  },
});


    // Permission Management - Other Permission Features (Clone, Archive, Unarchive)
   const permUserCloneFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:user-other-permissions.clone' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Clone',
    urn: 'client-settings.permissions:user-other-permissions.clone',
    description: 'Clone permissions',
    state: 'ACTIVE',
    displayOrder: 1,
    permissionKey: 'permissions.user-owned.clone',
    icon: 'copy',
    path: '/permissions/user-owned/clone',
    required: false,
    featureGroupId: permUserOtherFG.id,
    actionDisplayLayoutType: 'SPACE_ROUND',
  },
});

    const permUserArchiveFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:user-other-permissions.archive' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Archive',
    urn: 'client-settings.permissions:user-other-permissions.archive',
    description: 'Archive permissions',
    state: 'ACTIVE',
    displayOrder: 2,
    permissionKey: 'permissions.user-owned.archive',
    icon: 'archive',
    path: '/permissions/user-owned/archive',
    required: false,
    featureGroupId: permUserOtherFG.id,
    actionDisplayLayoutType: 'SPACE_ROUND',
  },
});

    const permUserUnarchiveFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:user-other-permissions.unarchive' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Unarchive',
    urn: 'client-settings.permissions:user-other-permissions.unarchive',
    description: 'Unarchive permissions',
    state: 'ACTIVE',
    displayOrder: 3,
    permissionKey: 'permissions.user-owned.unarchive',
    icon: 'unarchive',
    path: '/permissions/user-owned/unarchive',
    required: false,
    featureGroupId: permUserOtherFG.id,
    actionDisplayLayoutType: 'SPACE_ROUND',
  },
});


    const permOthersCloneFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:others-other-permissions.clone' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Clone',
    urn: 'client-settings.permissions:others-other-permissions.clone',
    description: 'Clone permissions (others)',
    state: 'ACTIVE',
    displayOrder: 1,
    permissionKey: 'permissions.others-owned.clone',
    icon: 'copy',
    path: '/permissions/others-owned/clone', // ✅ fixed
    required: false,
    featureGroupId: permOthersOtherFG.id,
    actionDisplayLayoutType: 'SPACE_ROUND',
  },
});

const permOthersArchiveFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:others-other-permissions.archive' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Archive',
    urn: 'client-settings.permissions:others-other-permissions.archive',
    description: 'Archive permissions (others)',
    state: 'ACTIVE',
    displayOrder: 2,
    permissionKey: 'permissions.others-owned.archive',
    icon: 'archive',
    path: '/permissions/others-owned/archive',
    required: false,
    featureGroupId: permOthersOtherFG.id,
    actionDisplayLayoutType: 'SPACE_ROUND',
  },
});

const permOthersUnarchiveFeature = await prisma.accessFeature.upsert({
  where: { urn: 'client-settings.permissions:others-other-permissions.unarchive' },
  update: {}, // update block removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'Unarchive',
    urn: 'client-settings.permissions:others-other-permissions.unarchive',
    description: 'Unarchive permissions (others)',
    state: 'ACTIVE',
    displayOrder: 3,
    permissionKey: 'permissions.others-owned.unarchive',
    icon: 'unarchive',
    path: '/permissions/others-owned/unarchive',
    required: false,
    featureGroupId: permOthersOtherFG.id,
    actionDisplayLayoutType: 'SPACE_ROUND',
  },
});


    // Permission Management NONAME Actions - User Actions
    await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:user-other-permissions.clone.noname' },
  update: {}, // update removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'NONAME',
    description: 'Clone',
    urn: 'client-settings.permissions:user-other-permissions.clone.noname',
    property: 'noname',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.user-owned.clone.noname',
    path: '/permissions/user-owned/clone/noname',
    displayOrder: 1,
    required: false,
    featureId: permUserCloneFeature.id,
  },
});

await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:user-other-permissions.archive.noname' },
  update: {}, // update removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'NONAME',
    description: 'Archive',
    urn: 'client-settings.permissions:user-other-permissions.archive.noname',
    property: 'noname',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.user-owned.archive.noname',
    path: '/permissions/user-owned/archive/noname',
    displayOrder: 1,
    required: false,
    featureId: permUserArchiveFeature.id,
  },
});

await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:user-other-permissions.unarchive.noname' }, // ✅ fixed typo
  update: {}, // update removed
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'NONAME',
    description: 'Unarchive',
    urn: 'client-settings.permissions:user-other-permissions.unarchive.noname',
    property: 'noname',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.user-owned.unarchive.noname',
    path: '/permissions/user-owned/unarchive/noname',
    displayOrder: 1,
    required: false,
    featureId: permUserUnarchiveFeature.id,
  },
});


    // Permission Management NONAME Actions - Others Actions
   await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:others-other-permissions.clone.noname' },
  update: {},
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'NONAME',
    description: 'Clone',
    urn: 'client-settings.permissions:others-other-permissions.clone.noname',
    property: 'noname',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.others-owned.clone.noname',
    path: '/permissions/others-owned/clone/noname',
    displayOrder: 1,
    required: false,
    featureId: permOthersCloneFeature.id,
  },
});

await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:others-other-permissions.archive.noname' },
  update: {},
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'NONAME',
    description: 'Archive',
    urn: 'client-settings.permissions:others-other-permissions.archive.noname',
    property: 'noname',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.others-owned.archive.noname',
    path: '/permissions/others-owned/archive/noname',
    displayOrder: 1,
    required: false,
    featureId: permOthersArchiveFeature.id,
  },
});

await prisma.accessAction.upsert({
  where: { urn: 'client-settings.permissions:others-other-permissions.unarchive.noname' },
  update: {},
  create: {
    createdAt: new Date(),
    createdBy: 1,
    updatedAt: new Date(),
    updatedBy: 1,
    type: 'PRE_DEFINED',
    name: 'NONAME',
    description: 'Unarchive',
    urn: 'client-settings.permissions:others-other-permissions.unarchive.noname',
    property: 'noname',
    valueType: 'BOOLEAN',
    defaultValue: 'false',
    state: 'ACTIVE',
    permissionKey: 'permissions.others-owned.unarchive.noname',
    path: '/permissions/others-owned/unarchive/noname',
    displayOrder: 1,
    required: false,
    featureId: permOthersUnarchiveFeature.id,
  },
});


    logger.info(' All Access Management features, feature groups, and actions upserted successfully.');
    logger.info(' Summary:');
    logger.info('- Permission Management: 2 root feature groups, 4 child feature groups');
    logger.info('- Core features with CRUD actions');
    logger.info('- Additional features with NONAME actions (Clone, Archive, Unarchive)');

  } catch (error) {
    logger.error('Error seeding Complete Access Management', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();