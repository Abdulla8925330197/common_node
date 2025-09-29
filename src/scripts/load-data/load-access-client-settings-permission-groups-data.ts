import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

async function main() {
  try {
    logger.info('Seeding Permission Groups Management: Feature Groups, Features, and Actions...');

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

    // 2. Get module reference for Permission Groups Management
    const ClientSettingsPermissionGroupsModuleId = await prisma.accessModule.findUnique({
      where: { urn: 'client-settings.permission-groups' }
    });
    if (!ClientSettingsPermissionGroupsModuleId) {
      throw new Error('Permission Groups Management module not found');
    }

    logger.info('Creating Permission Groups Management feature groups...');

    // === ROOT FEATURE GROUPS ===
    // Root feature group: Owned by - User
    const pgUserRootFG = await prisma.accessFeatureGroup.upsert({
      where: { urn: 'client-settings.permission-groups:owned-by-user' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Owned by - User',
        urn: 'client-settings.permission-groups:owned-by-user',
        description: 'Permission Groups owned by user',
        state: 'ACTIVE',
        displayOrder: 1,
        icon: 'user',
        path: '/permission-groups-management/user-owned',
        moduleId: ClientSettingsPermissionGroupsModuleId.id,
        parentId: null,
        level: 0,
        materializedPath: null,
        hasChildren: true,
        childrenDisplayLayoutType: 'CARD',
        childrenDisplayLayoutModel: JSON.stringify({ allowSelectAll: true, expandable: false, defaultExpanded: false }),
        featureDisplayLayoutType: null,
        featureDisplayLayoutModel: null,
        actionDisplayLayoutType: null,
        actionDisplayLayoutModel: null,
      },
    });

    // Root feature group: Owned by - Others
    const pgOthersRootFG = await prisma.accessFeatureGroup.upsert({
      where: { urn: 'client-settings.permission-groups:owned-by-others' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Owned by - Others',
        urn: 'client-settings.permission-groups:owned-by-others',
        description: 'Permission Groups owned by others',
        state: 'ACTIVE',
        displayOrder: 2,
        icon: 'others',
        path: '/permission-groups-management/others-owned',
        moduleId: ClientSettingsPermissionGroupsModuleId.id,
        parentId: null,
        level: 0,
        materializedPath: null,
        hasChildren: true,
        childrenDisplayLayoutType: 'CARD',
        childrenDisplayLayoutModel: JSON.stringify({ allowSelectAll: true, expandable: false, defaultExpanded: false }),
        featureDisplayLayoutType: null,
        featureDisplayLayoutModel: null,
        actionDisplayLayoutType: null,
        actionDisplayLayoutModel: null,
      },
    });

    // === CHILD FEATURE GROUPS ===
    // User - Core Feature Permissions
    const pgUserCoreFG = await prisma.accessFeatureGroup.upsert({
      where: { urn: 'client-settings.permission-groups:user-core-feature-permissions' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Core Feature Permissions',
        urn: 'client-settings.permission-groups:user-core-feature-permissions',
        description: 'Core permissions for user-owned permission groups',
        state: 'ACTIVE',
        displayOrder: 1,
        icon: null,
        path: null,
        moduleId: ClientSettingsPermissionGroupsModuleId.id,
        parentId: pgUserRootFG.id,
        level: 1,
        materializedPath: null,
        hasChildren: false,
        childrenDisplayLayoutType: null,
        childrenDisplayLayoutModel: null,
        featureDisplayLayoutType: 'ACTION_ONLY',
        featureDisplayLayoutModel: null,
        actionDisplayLayoutType: null,
        actionDisplayLayoutModel: null,
      },
    });


    // User - Other Permissions
    const pgUserOtherFG = await prisma.accessFeatureGroup.upsert({
      where: { urn: 'client-settings.permission-groups:user-other-permissions' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Other Permissions',
        urn: 'client-settings.permission-groups:user-other-permissions',
        description: 'Miscellaneous permissions for user-owned permission groups',
        state: 'ACTIVE',
        displayOrder: 2,
        icon: null,
        path: null,
        moduleId: ClientSettingsPermissionGroupsModuleId.id,
        parentId: pgUserRootFG.id,
        level: 1,
        materializedPath: null,
        hasChildren: false,
        childrenDisplayLayoutType: null,
        childrenDisplayLayoutModel: null,
        featureDisplayLayoutType: 'SPACE_ROUND',
        featureDisplayLayoutModel: null,
        actionDisplayLayoutType: null,
        actionDisplayLayoutModel: null,
      },
    });

    // Others - Core Feature Permissions
    const pgOthersCoreFG = await prisma.accessFeatureGroup.upsert({
      where: { urn: 'client-settings.permission-groups:others-core-feature-permissions' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Core Feature Permissions',
        urn: 'client-settings.permission-groups:others-core-feature-permissions',
        description: 'Core permissions for others-owned permission groups',
        state: 'ACTIVE',
        displayOrder: 1,
        icon: null,
        path: null,
        moduleId: ClientSettingsPermissionGroupsModuleId.id,
        parentId: pgOthersRootFG.id,
        level: 1,
        materializedPath: null,
        hasChildren: false,
        childrenDisplayLayoutType: null,
        childrenDisplayLayoutModel: null,
        featureDisplayLayoutType: 'ACTION_ONLY',
        featureDisplayLayoutModel: null,
        actionDisplayLayoutType: null,
        actionDisplayLayoutModel: null,
      },
    });


    // Others - Other Permissions
    const pgOthersOtherFG = await prisma.accessFeatureGroup.upsert({
      where: { urn: 'client-settings.permission-groups:others-other-permissions' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Other Permissions',
        urn: 'client-settings.permission-groups:others-other-permissions',
        description: 'Miscellaneous permissions for others-owned permission groups',
        state: 'ACTIVE',
        displayOrder: 2,
        icon: null,
        path: null,
        moduleId: ClientSettingsPermissionGroupsModuleId.id,
        parentId: pgOthersRootFG.id,
        level: 1,
        materializedPath: null,
        hasChildren: false,
        childrenDisplayLayoutType: null,
        childrenDisplayLayoutModel: null,
        featureDisplayLayoutType: 'SPACE_ROUND',
        featureDisplayLayoutModel: null,
        actionDisplayLayoutType: null,
        actionDisplayLayoutModel: null,
      },
    });

    logger.info('Creating Permission Groups Management core features...');

    // === CORE FEATURES ===
    // User Permission Groups Feature
    const pgUserFeature = await prisma.accessFeature.upsert({
      where: { urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Permission Groups',
        urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups',
        description: 'Manage permission groups owned by user',
        state: 'ACTIVE',
        displayOrder: 1,
        permissionKey: 'permission-groups-management.user-owned.permission-groups',
        icon: 'layer-group',
        path: '/permission-groups-management/user-owned/permission-groups',
        required: false,
        featureGroupId: pgUserCoreFG.id,
        actionDisplayLayoutType: 'ACTION_ONLY',
        actionDisplayLayoutModel: null,
      },
    });

    const pgOthersFeature = await prisma.accessFeature.upsert({
      where: { urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Permission Groups',
        urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups',
        description: 'Manage permission groups owned by others',
        state: 'ACTIVE',
        displayOrder: 1,
        permissionKey: 'permission-groups-management.others-owned.permission-groups',
        icon: 'layer-group',
        path: '/permission-groups-management/others-owned/permission-groups',
        required: false,
        featureGroupId: pgOthersCoreFG.id,
        actionDisplayLayoutType: 'ACTION_ONLY',
        actionDisplayLayoutModel: null,
      },
    });

    logger.info('Creating Permission Groups Management core actions...');

    // === CORE ACTIONS ===
    // User Permission Groups Actions (CRUD)
    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.add' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Add',
        description: 'Add permission group',
        urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.add',
        property: 'add',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.user-owned.permission-groups.add',
        path: '/permission-groups-management/user-owned/permission-groups/add',
        displayOrder: 1,
        required: false,
        featureId: pgUserFeature.id,
      },
    });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.view' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'View',
        description: 'View permission group',
        urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.view',
        property: 'view',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.user-owned.permission-groups.view',
        path: '/permission-groups-management/user-owned/permission-groups/view',
        displayOrder: 2,
        required: false,
        featureId: pgUserFeature.id,
      },
    });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.edit' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Edit',
        description: 'Edit permission group',
        urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.edit',
        property: 'edit',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.user-owned.permission-groups.edit',
        path: '/permission-groups-management/user-owned/permission-groups/edit',
        displayOrder: 3,
        required: false,
        featureId: pgUserFeature.id,
      },
    });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.delete' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Delete',
        description: 'Delete permission group',
        urn: 'client-settings.permission-groups:user-core-feature-permissions.permission-groups.delete',
        property: 'delete',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.user-owned.permission-groups.delete',
        path: '/permission-groups-management/user-owned/permission-groups/delete',
        displayOrder: 4,
        required: false,
        featureId: pgUserFeature.id,
      },
    });

    // Others Permission Groups Actions 
    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.add' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'add',
        description: 'add permission group',
        urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.add',
        property: 'add',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.others-owned.permission-groups.add',
        path: '/permission-groups-management/others-owned/permission-groups/add',
        displayOrder: 2,
        required: false,
        featureId: pgOthersFeature.id,
      },
    });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.view' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'View',
        description: 'View permission group',
        urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.view',
        property: 'view',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.others-owned.permission-groups.view',
        path: '/permission-groups-management/others-owned/permission-groups/view',
        displayOrder: 2,
        required: false,
        featureId: pgOthersFeature.id,
      },
    });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.edit' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Edit',
        description: 'Edit permission group',
        urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.edit',
        property: 'edit',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.others-owned.permission-groups.edit',
        path: '/permission-groups-management/others-owned/permission-groups/edit',
        displayOrder: 3,
        required: false,
        featureId: pgOthersFeature.id,
      },
    });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.delete' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Delete',
        description: 'Delete permission group',
        urn: 'client-settings.permission-groups:others-core-feature-permissions.permission-groups.delete',
        property: 'delete',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.others-owned.permission-groups.delete',
        path: '/permission-groups-management/others-owned/permission-groups/delete',
        displayOrder: 4,
        required: false,
        featureId: pgOthersFeature.id,
      },
    });

    logger.info('Creating Permission Groups Management other permission features...');

    // === OTHER PERMISSION FEATURES (Clone, Archive, Unarchive) ===
    // User Other Permission Features
    const pgUserCloneFeature = await prisma.accessFeature.upsert({
      where: {
        urn: 'client-settings.permission-groups:user-other-permissions.clone',
      },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Clone',
        urn: 'client-settings.permission-groups:user-other-permissions.clone',
        description: 'Clone permission groups',
        state: 'ACTIVE',
        displayOrder: 1,
        permissionKey: 'permission-groups-management.user-owned.clone',
        icon: 'copy',
        path: '/permission-groups-management/user-owned/clone',
        required: false,
        featureGroupId: pgUserOtherFG.id,
        actionDisplayLayoutType: 'SPACE_ROUND',
        actionDisplayLayoutModel: null,
      },
    });

    const pgUserArchiveFeature = await prisma.accessFeature.upsert({
      where: {
        urn: 'client-settings.permission-groups:user-other-permissions.archive',
      },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Archive',
        urn: 'client-settings.permission-groups:user-other-permissions.archive',
        description: 'Archive permission groups',
        state: 'ACTIVE',
        displayOrder: 2,
        permissionKey: 'permission-groups-management.user-owned.archive',
        icon: 'archive',
        path: '/permission-groups-management/user-owned/archive',
        required: false,
        featureGroupId: pgUserOtherFG.id,
        actionDisplayLayoutType: 'SPACE_ROUND',
        actionDisplayLayoutModel: null,
      },
    });

    const pgUserUnarchiveFeature = await prisma.accessFeature.upsert({
      where: {
        urn: 'client-settings.permission-groups:user-other-permissions.unarchive',
      },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Unarchive',
        urn: 'client-settings.permission-groups:user-other-permissions.unarchive',
        description: 'Unarchive permission groups',
        state: 'ACTIVE',
        displayOrder: 3,
        permissionKey: 'permission-groups-management.user-owned.unarchive',
        icon: 'unarchive',
        path: '/permission-groups-management/user-owned/unarchive',
        required: false,
        featureGroupId: pgUserOtherFG.id,
        actionDisplayLayoutType: 'SPACE_ROUND',
        actionDisplayLayoutModel: null,
      },
    });

    // Others Other Permission Features
    const pgOthersCloneFeature = await prisma.accessFeature.upsert({
      where: { urn: 'client-settings.permission-groups:others-other-permissions.clone' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Clone',
        urn: 'client-settings.permission-groups:others-other-permissions.clone',
        description: 'Clone permission groups (others)',
        state: 'ACTIVE',
        displayOrder: 1,
        permissionKey: 'permission-groups-management.others-owned.clone',
        icon: 'copy',
        path: '/permission-groups-management/others-owned/clone',
        required: false,
        featureGroupId: pgOthersOtherFG.id,
        actionDisplayLayoutType: 'SPACE_ROUND',
        actionDisplayLayoutModel: null,
      },
    });

    const pgOthersArchiveFeature = await prisma.accessFeature.upsert({
      where: { urn: 'client-settings.permission-groups:others-other-permissions.archive' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Archive',
        urn: 'client-settings.permission-groups:others-other-permissions.archive',
        description: 'Archive permission groups (others)',
        state: 'ACTIVE',
        displayOrder: 2,
        permissionKey: 'permission-groups-management.others-owned.archive',
        icon: 'archive',
        path: '/permission-groups-management/others-owned/archive',
        required: false,
        featureGroupId: pgOthersOtherFG.id,
        actionDisplayLayoutType: 'SPACE_ROUND',
        actionDisplayLayoutModel: null,
      },
    });

    const pgOthersUnarchiveFeature = await prisma.accessFeature.upsert({
      where: { urn: 'client-settings.permission-groups:others-other-permissions.unarchive' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'Unarchive',
        urn: 'client-settings.permission-groups:others-other-permissions.unarchive',
        description: 'Unarchive permission groups (others)',
        state: 'ACTIVE',
        displayOrder: 3,
        permissionKey: 'permission-groups-management.others-owned.unarchive',
        icon: 'unarchive',
        path: '/permission-groups-management/others-owned/unarchive',
        required: false,
        featureGroupId: pgOthersOtherFG.id,
        actionDisplayLayoutType: 'SPACE_ROUND',
        actionDisplayLayoutModel: null,
      },
    });

    // === NONAME ACTIONS ===
    // User Other Permission NONAME Actions

    await prisma.accessAction.upsert({
      where: {
        urn: 'client-settings.permission-groups:user-other-permissions.clone.noname',
      },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'NONAME',
        description: 'Clone',
        urn: 'client-settings.permission-groups:user-other-permissions.clone.noname',
        property: 'noname',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.user-owned.clone.noname',
        path: '/permission-groups-management/user-owned/clone/noname',
        displayOrder: 1,
        required: false,
        featureId: pgUserCloneFeature.id,
      },
    }),
      await prisma.accessAction.upsert({
        where: {
          urn: 'client-settings.permission-groups:user-other-permissions.archive.noname',
        },
        update: {},
        create: {
          createdAt: new Date(),
          createdBy: 1,
          updatedAt: new Date(),
          updatedBy: 1,
          type: 'PRE_DEFINED',
          name: 'NONAME',
          description: 'Archive',
          urn: 'client-settings.permission-groups:user-other-permissions.archive.noname',
          property: 'noname',
          valueType: 'BOOLEAN',
          defaultValue: 'false',
          state: 'ACTIVE',
          permissionKey: 'permission-groups-management.user-owned.archive.noname',
          path: '/permission-groups-management/user-owned/archive/noname',
          displayOrder: 1,
          required: false,
          featureId: pgUserArchiveFeature.id,
        },
      }),
      await prisma.accessAction.upsert({
        where: {
          urn: 'client-settings.permission-groups:user-other-permissions.unarchive.noname',
        },
        update: {},
        create: {
          createdAt: new Date(),
          createdBy: 1,
          updatedAt: new Date(),
          updatedBy: 1,
          type: 'PRE_DEFINED',
          name: 'NONAME',
          description: 'Unarchive',
          urn: 'client-settings.permission-groups:user-other-permissions.unarchive.noname',
          property: 'noname',
          valueType: 'BOOLEAN',
          defaultValue: 'false',
          state: 'ACTIVE',
          permissionKey: 'permission-groups-management.user-owned.unarchive.noname',
          path: '/permission-groups-management/user-owned/unarchive/noname',
          displayOrder: 1,
          required: false,
          featureId: pgUserUnarchiveFeature.id,
        },
      }),


      await prisma.accessAction.upsert({
        where: { urn: 'client-settings.permission-groups:others-other-permissions.clone.noname' },
        update: {},
        create: {
          createdAt: new Date(),
          createdBy: 1,
          updatedAt: new Date(),
          updatedBy: 1,
          type: 'PRE_DEFINED',
          name: 'NONAME',
          description: 'Clone',
          urn: 'client-settings.permission-groups:others-other-permissions.clone.noname',
          property: 'noname',
          valueType: 'BOOLEAN',
          defaultValue: 'false',
          state: 'ACTIVE',
          permissionKey: 'permission-groups-management.others-owned.clone.noname',
          path: '/permission-groups-management/others-owned/clone/noname',
          displayOrder: 1,
          required: false,
          featureId: pgUserCloneFeature.id,
        },
      });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:others-other-permissions.archive.noname' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'NONAME',
        description: 'Archive',
        urn: 'client-settings.permission-groups:others-other-permissions.archive.noname',
        property: 'noname',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.others-owned.archive.noname',
        path: '/permission-groups-management/others-owned/archive/noname',
        displayOrder: 1,
        required: false,
        featureId: pgOthersArchiveFeature.id,
      },
    });

    await prisma.accessAction.upsert({
      where: { urn: 'client-settings.permission-groups:others-other-permissions.unarchive.noname' },
      update: {},
      create: {
        createdAt: new Date(),
        createdBy: 1,
        updatedAt: new Date(),
        updatedBy: 1,
        type: 'PRE_DEFINED',
        name: 'NONAME',
        description: 'Unarchive',
        urn: 'client-settings.permission-groups:others-other-permissions.unarchive.noname',
        property: 'noname',
        valueType: 'BOOLEAN',
        defaultValue: 'false',
        state: 'ACTIVE',
        permissionKey: 'permission-groups-management.others-owned.unarchive.noname',
        path: '/permission-groups-management/others-owned/unarchive/noname',
        displayOrder: 1,
        required: false,
        featureId: pgOthersUnarchiveFeature.id,
      },
    });


    // Others Other Permission NONAME Actions

    logger.info('All Permission Groups Management features, feature groups, and actions upserted successfully.');
    logger.info('Summary:');
    logger.info('- Permission Groups Management: 2 root feature groups, 4 child feature groups');
    logger.info('- Core features: User-owned and Others-owned Permission Groups with CRUD actions');
    logger.info('- Additional features: Clone, Archive, Unarchive with NONAME actions');
    logger.info('- Total Feature Groups: 6');
    logger.info('- Total Features: 8');
    logger.info('- Total Actions: 13 (7 core + 6 NONAME)');

  } catch (error) {
    logger.error('Error seeding Permission Groups Management', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();