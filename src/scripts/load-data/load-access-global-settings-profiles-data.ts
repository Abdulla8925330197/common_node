import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

async function main() {
    try {
        logger.info('Seeding Access Management: Feature Groups, Features, and Actions...');

        // 1. Ensure system profile exists (id = 1)
        const systemProfile = await prisma.profile.upsert({
            where: { id: 1 },
            update: {
                updatedAt: new Date(),
                updatedBy: 1,
            },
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

        // 2. Get Profiles Module ID

        const ProfilesModule = await prisma.accessModule.findUnique({
            where: { urn: 'global-settings.profiles' }
        });
        if (!ProfilesModule) throw new Error('Profile Management module not found');

        // --- Profile MANAGEMENT ---
        logger.info('Creating Profile Management feature groups...');


        // Root feature groups

        // --- Root Feature Groups: Owned by - User ---
        const UserRootFG = await prisma.accessFeatureGroup.upsert({
            where: { urn: 'global-settings.profiles:owned-by-user' },
            update: {}, // do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Owned by - User',
                urn: 'global-settings.profiles:owned-by-user',
                description: 'Profiles owned by internal user',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ProfilesModule.id,
                parentId: null,
                level: 0,
                materializedPath: null,
                hasChildren: true,
                childrenDisplayLayoutType: 'TAB',
                childrenDisplayLayoutModel: JSON.stringify({
                    allowSelectAll: true,
                    expandable: false,
                    defaultExpanded: false,
                }),
                featureDisplayLayoutType: null,
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        // --- Root Feature Groups: Owned by - Others ---
        const OthersRootFG = await prisma.accessFeatureGroup.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others' },
            update: {}, // do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Owned by - Others',
                urn: 'global-settings.profiles:owned-by-others',
                description: 'Profiles owned by external or delegated users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ProfilesModule.id,
                parentId: null,
                level: 0,
                materializedPath: null,
                hasChildren: true,
                childrenDisplayLayoutType: 'TAB',
                childrenDisplayLayoutModel: JSON.stringify({ allowSelectAll: true, expandable: false, defaultExpanded: false }),
                featureDisplayLayoutType: null,
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        // --- Child Feature Group: Internal Master Profile ---
        const ProfilesUserInternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Master Profile',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile',
                description: 'Internal Master Profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ProfilesModule.id,           // Replace with your module object reference
                parentId: UserRootFG.id,       // Replace with your root feature group reference
                level: 1,
                materializedPath: null,
                hasChildren: true,
                childrenDisplayLayoutType: 'CARD',
                childrenDisplayLayoutModel: JSON.stringify({
                    allowSelectAll: true,
                    expandable: false,
                    defaultExpanded: false,
                }),
                featureDisplayLayoutType: 'ACTION_ONLY',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        // --- Child Feature Group: External Master Profile ---
        const ProfilesUserExternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External Master Profile',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile',
                description: 'External Master Profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ProfilesModule.id,           // Replace with your module object reference
                parentId: UserRootFG.id,       // Replace with your root feature group reference
                level: 1,
                materializedPath: null,
                hasChildren: true,
                childrenDisplayLayoutType: 'CARD',
                childrenDisplayLayoutModel: JSON.stringify({
                    allowSelectAll: true,
                    expandable: false,
                    defaultExpanded: false,
                }),
                featureDisplayLayoutType: 'ACTION_ONLY',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        // --- Child Feature Group: Internal Master Profile (owned by Others) ---
        const ProfilesOthersInternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Master Profile',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile',
                description: 'Internal Master Profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ProfilesModule.id,
                parentId: OthersRootFG.id,
                level: 1,
                materializedPath: null,
                hasChildren: true,
                childrenDisplayLayoutType: 'CARD',
                childrenDisplayLayoutModel: JSON.stringify({ allowSelectAll: true, expandable: false, defaultExpanded: false }),
                featureDisplayLayoutType: 'ACTION_ONLY',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        // --- Child Feature Group: External Master Profile (owned by Others) ---
        const ProfilesOthersExternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External Master Profile',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile',
                description: 'External Master Profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ProfilesModule.id,
                parentId: OthersRootFG.id,
                level: 1,
                materializedPath: null,
                hasChildren: true,
                childrenDisplayLayoutType: 'CARD',
                childrenDisplayLayoutModel: JSON.stringify({ allowSelectAll: true, expandable: false, defaultExpanded: false }),
                featureDisplayLayoutType: 'ACTION_ONLY',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        // -- Grandchild Feature Groups for Internal and External Master Profiles

        //   -- User-Owned Internal Master Profile sub-groups
        const ProfilesUserInternalCorePermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: { urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions',
                description: 'Core permissions for internal master profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ProfilesModule.id,
                parentId: ProfilesUserInternalChildFG.id,
                level: 2,
                materializedPath: null,
                hasChildren: false,
                childrenDisplayLayoutType: null,
                childrenDisplayLayoutModel: null,
                featureDisplayLayoutType: 'SPACE_BETWEEN_WITH_ACTION_NAME',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        const ProfilesUserInternalOtherPermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: { urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions',
                description: 'Additional permissions for internal master profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ProfilesModule.id,
                parentId: ProfilesUserInternalChildFG.id,
                level: 2,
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

        //   -- User-Owned External Master Profile sub-groups
        const ProfilesUserExternalCorePermissionsGroup = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions',
                description: 'Core permissions for external master profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ProfilesModule.id,
                parentId: ProfilesUserExternalChildFG.id,
                level: 2,
                materializedPath: null,
                hasChildren: false,
                childrenDisplayLayoutType: null,
                childrenDisplayLayoutModel: null,
                featureDisplayLayoutType: 'SPACE_BETWEEN_WITH_ACTION_NAME',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        const ProfilesUserExternalOtherPermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions',
                description: 'Additional permissions for external master profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ProfilesModule.id,
                parentId: ProfilesUserExternalChildFG.id,
                level: 2,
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




        // -- Others-Owned Internal Master Profile sub-groups(here)
        const ProfilesOthersInternalCorePermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions',
            },
            update: {}, // No update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions',
                description: 'Core permissions for internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ProfilesModule.id,
                parentId: ProfilesOthersInternalChildFG.id,
                level: 2,
                materializedPath: null,
                hasChildren: false,
                childrenDisplayLayoutType: null,
                childrenDisplayLayoutModel: null,
                featureDisplayLayoutType: 'SPACE_BETWEEN_WITH_ACTION_NAME',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        const ProfilesOthersInternalOtherPermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions',
            },
            update: {}, // No update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions',
                description: 'Additional permissions for internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ProfilesModule.id,
                parentId: ProfilesOthersInternalChildFG.id,
                level: 2,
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

        const ProfilesOthersExternalCorePermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions',
                description: 'Core permissions for external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ProfilesModule.id,
                parentId: ProfilesOthersExternalChildFG.id,
                level: 2,
                materializedPath: null,
                hasChildren: false,
                childrenDisplayLayoutType: null,
                childrenDisplayLayoutModel: null,
                featureDisplayLayoutType: 'SPACE_BETWEEN_WITH_ACTION_NAME',
                featureDisplayLayoutModel: null,
                actionDisplayLayoutType: null,
                actionDisplayLayoutModel: null,
            },
        });

        const ProfilesOthersExternalOtherPermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions',
                description: 'Additional permissions for external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ProfilesModule.id,
                parentId: ProfilesOthersExternalChildFG.id,
                level: 2,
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

        // Create Profile Management Features and Actions
        logger.info('Creating Profile Management features and actions...');

        const UserInternalMasterProfileFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile',
            },
            update: {}, // no update logic as per your requirement
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Master Profile',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile',
                description: 'Manage internal master profiles owned by current user',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.internal-master-profile',
                icon: 'profile',
                path: '/profiles/user-owned/internal-master-profile',
                required: false,
                featureGroupId: ProfilesUserInternalCorePermissionsGroupId.id, // Make sure this is declared and set earlier
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalMasterProfileFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile',
            },
            update: {}, // no update block as per your request
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External Master Profile',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile',
                description: 'Manage external master profiles owned by current user',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.external-master-profile',
                icon: 'profile',
                path: '/profiles/user-owned/external-master-profile',
                required: false,
                featureGroupId: ProfilesUserExternalCorePermissionsGroup.id, // 👈 make sure this is already fetched/declared
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        // Internal Master Profile (Others-Owned)
        const OthersInternalMasterProfileFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Master Profile',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile',
                description: 'Manage internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.internal-master-profile',
                icon: 'profile',
                path: '/profiles/others-owned/internal-master-profile',
                required: false,
                featureGroupId: ProfilesOthersInternalCorePermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        // External Master Profile (Others-Owned)
        const OthersExternalMasterProfileFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External Master Profile',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile',
                description: 'Manage external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.external-master-profile',
                icon: 'profile',
                path: '/profiles/others-owned/external-master-profile',
                required: false,
                featureGroupId: ProfilesOthersExternalCorePermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        //   -- User-Owned Internal Master Profile Other Permissions
        const UserInternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.import',
                description: 'Import internal master profiles',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.internal-master-profile.import',
                icon: 'import',
                path: '/profiles/user-owned/internal-master-profile/import',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id, // ensure `.id` is fetched correctly
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unarchive',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unarchive',
                description: 'Unarchive internal master profiles',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.user-owned.internal-master-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/user-owned/internal-master-profile/unarchive',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.deactivate',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.deactivate',
                description: 'Deactivate internal master profiles',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.user-owned.internal-master-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/user-owned/internal-master-profile/deactivate',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.bulk-edit',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Bulk Edit',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.bulk-edit',
                description: 'Deactivate internal master profiles',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.user-owned.internal-master-profile.bulk-edit',
                icon: 'bulk-edit',
                path: '/profiles/user-owned/internal-master-profile/bulk-edit',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.clone',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Clone',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.clone',
                description: 'Clone internal master profiles',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.user-owned.internal-master-profile.clone',
                icon: 'copy',
                path: '/profiles/user-owned/internal-master-profile/clone',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });


        const UserInternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.activate',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.activate',
                description: 'Activate internal master profiles',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.user-owned.internal-master-profile.activate',
                icon: 'activate',
                path: '/profiles/user-owned/internal-master-profile/activate',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.archive',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.archive',
                description: 'Archive internal master profiles',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.user-owned.internal-master-profile.archive',
                icon: 'archive',
                path: '/profiles/user-owned/internal-master-profile/archive',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unfreeze',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unfreeze',
                description: 'Unfreeze internal master profiles',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.user-owned.internal-master-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/user-owned/internal-master-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.freeze',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.freeze',
                description: 'Freeze internal master profiles',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.user-owned.internal-master-profile.freeze',
                icon: 'freeze',
                path: '/profiles/user-owned/internal-master-profile/freeze',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalResetPasswordFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.reset-password',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Reset Password',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.reset-password',
                description: 'Reset password for internal master profiles',
                state: 'ACTIVE',
                displayOrder: 10,
                permissionKey: 'profiles.user-owned.internal-master-profile.reset-password',
                icon: 'reset-password',
                path: '/profiles/user-owned/internal-master-profile/reset-password',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        //  -- User-Owned External Master Profile Other Permissions (Same as Internal)
        const UserExternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.import',
                description: 'Import external master profiles',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.external-master-profile.import',
                icon: 'import',
                path: '/profiles/user-owned/external-master-profile/import',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unarchive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unarchive',
                description: 'Unarchive external master profiles',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.user-owned.external-master-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/user-owned/external-master-profile/unarchive',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.deactivate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.deactivate',
                description: 'Deactivate external master profiles',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.user-owned.external-master-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/user-owned/external-master-profile/deactivate',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.bulk-edit',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Bulk Edit',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.bulk-edit',
                description: 'Bulk edit external master profiles',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.user-owned.external-master-profile.bulk-edit',
                icon: 'bulk-edit',
                path: '/profiles/user-owned/external-master-profile/bulk-edit',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.clone',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Clone',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.clone',
                description: 'Clone external master profiles',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.user-owned.external-master-profile.clone',
                icon: 'copy',
                path: '/profiles/user-owned/external-master-profile/clone',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.activate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.activate',
                description: 'Activate external master profiles',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.user-owned.external-master-profile.activate',
                icon: 'activate',
                path: '/profiles/user-owned/external-master-profile/activate',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.archive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.archive',
                description: 'Archive external master profiles',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.user-owned.external-master-profile.archive',
                icon: 'archive',
                path: '/profiles/user-owned/external-master-profile/archive',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unfreeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unfreeze',
                description: 'Unfreeze external master profiles',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.user-owned.external-master-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/user-owned/external-master-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.freeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.freeze',
                description: 'Freeze external master profiles',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.user-owned.external-master-profile.freeze',
                icon: 'freeze',
                path: '/profiles/user-owned/external-master-profile/freeze',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });


        // -- Others-Owned Internal Master Profile Other Permissions
        const OthersInternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.import',
                description: 'Import internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.internal-master-profile.import',
                icon: 'import',
                path: '/profiles/others-owned/internal-master-profile/import',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unarchive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unarchive',
                description: 'Unarchive internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.others-owned.internal-master-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/others-owned/internal-master-profile/unarchive',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.deactivate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.deactivate',
                description: 'Deactivate internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.others-owned.internal-master-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/others-owned/internal-master-profile/deactivate',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.bulk-edit',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Bulk Edit',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.bulk-edit',
                description: 'Bulk edit internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.others-owned.internal-master-profile.bulk-edit',
                icon: 'bulk-edit',
                path: '/profiles/others-owned/internal-master-profile/bulk-edit',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.clone',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Clone',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.clone',
                description: 'Clone internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.others-owned.internal-master-profile.clone',
                icon: 'clone',
                path: '/profiles/others-owned/internal-master-profile/clone',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.activate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.activate',
                description: 'Activate internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.others-owned.internal-master-profile.activate',
                icon: 'activate',
                path: '/profiles/others-owned/internal-master-profile/activate',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.archive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.archive',
                description: 'Archive internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.others-owned.internal-master-profile.archive',
                icon: 'archive',
                path: '/profiles/others-owned/internal-master-profile/archive',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unfreeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unfreeze',
                description: 'Unfreeze internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.others-owned.internal-master-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/others-owned/internal-master-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.freeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.freeze',
                description: 'Freeze internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.others-owned.internal-master-profile.freeze',
                icon: 'freeze',
                path: '/profiles/others-owned/internal-master-profile/freeze',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalResetPasswordFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.reset-password',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Reset Password',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.reset-password',
                description: 'Reset password for internal master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 10,
                permissionKey: 'profiles.others-owned.internal-master-profile.reset-password',
                icon: 'reset-password',
                path: '/profiles/others-owned/internal-master-profile/reset-password',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        //   -- Others-Owned External Master Profile Other Permissions

        const OthersExternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.import',
                description: 'Import external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.external-master-profile.import',
                icon: 'import',
                path: '/profiles/others-owned/external-master-profile/import',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unarchive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unarchive',
                description: 'Unarchive external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.others-owned.external-master-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/others-owned/external-master-profile/unarchive',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.deactivate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.deactivate',
                description: 'Deactivate external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.others-owned.external-master-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/others-owned/external-master-profile/deactivate',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.bulk-edit',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Bulk Edit',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.bulk-edit',
                description: 'Bulk edit external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.others-owned.external-master-profile.bulk-edit',
                icon: 'bulk-edit',
                path: '/profiles/others-owned/external-master-profile/bulk-edit',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.clone',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Clone',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.clone',
                description: 'Clone external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.others-owned.external-master-profile.clone',
                icon: 'copy',
                path: '/profiles/others-owned/external-master-profile/clone',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.activate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.activate',
                description: 'Activate external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.others-owned.external-master-profile.activate',
                icon: 'activate',
                path: '/profiles/others-owned/external-master-profile/activate',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.archive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.archive',
                description: 'Archive external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.others-owned.external-master-profile.archive',
                icon: 'archive',
                path: '/profiles/others-owned/external-master-profile/archive',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unfreeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unfreeze',
                description: 'Unfreeze external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.others-owned.external-master-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/others-owned/external-master-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.freeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.freeze',
                description: 'Freeze external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.others-owned.external-master-profile.freeze',
                icon: 'freeze',
                path: '/profiles/others-owned/external-master-profile/freeze',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalResetPasswordFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.reset-password',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Reset Password',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.reset-password',
                description: 'Reset password for external master profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 10,
                permissionKey: 'profiles.others-owned.external-master-profile.reset-password',
                icon: 'reset-password',
                path: '/profiles/others-owned/external-master-profile/reset-password',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        // -- Profiles AccessAction INSERT Script
        //     -- This script creates AccessAction records for the profiles module based on the features defined


        //  -- User-Owned Internal Master Profile Core Actions (Note: Add is disabled as per comment)
        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.add',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Add',
                description: 'Add internal master profile details',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.add',
                property: 'add',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-master-profile.add',
                path: '/profiles/user-owned/internal-master-profile/add',
                displayOrder: 1,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View internal master profile details',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-master-profile.view',
                path: '/profiles/user-owned/internal-master-profile/view',
                displayOrder: 1,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit internal master profile information',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-master-profile.edit',
                path: '/profiles/user-owned/internal-master-profile/edit',
                displayOrder: 2,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete internal master profiles',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.core-permissions.internal-master-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-master-profile.delete',
                path: '/profiles/user-owned/internal-master-profile/delete',
                displayOrder: 3,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });


        //  -- User-Owned External Master Profile Core Actions (Note: Add is disabled as per comment)
        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.add',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Add',
                description: 'Add external master profile details',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.add',
                property: 'add',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-master-profile.add',
                path: '/profiles/user-owned/external-master-profile/add',
                displayOrder: 1,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View external master profile details',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-master-profile.view',
                path: '/profiles/user-owned/external-master-profile/view',
                displayOrder: 1,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit external master profile information',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-master-profile.edit',
                path: '/profiles/user-owned/external-master-profile/edit',
                displayOrder: 2,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete external master profiles',
                urn: 'global-settings.profiles:owned-by-user.external-master-profile.core-permissions.external-master-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-master-profile.delete',
                path: '/profiles/user-owned/external-master-profile/delete',
                displayOrder: 3,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });


        // -- Others-Owned Internal Master Profile Core Actions
        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View internal master profile details (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.view',
                path: '/profiles/others-owned/internal-master-profile/view',
                displayOrder: 2,
                required: false,
                featureId: OthersInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit internal master profile information (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.edit',
                path: '/profiles/others-owned/internal-master-profile/edit',
                displayOrder: 3,
                required: false,
                featureId: OthersInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete internal master profiles (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.core-permissions.internal-master-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.delete',
                path: '/profiles/others-owned/internal-master-profile/delete',
                displayOrder: 4,
                required: false,
                featureId: OthersInternalMasterProfileFeatureId.id,
            },
        });



        // -- Others-Owned External Master Profile Core Actions
        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View external master profile details (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.view',
                path: '/profiles/others-owned/external-master-profile/view',
                displayOrder: 2,
                required: false,
                featureId: OthersExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit external master profile information (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.edit',
                path: '/profiles/others-owned/external-master-profile/edit',
                displayOrder: 3,
                required: false,
                featureId: OthersExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete external master profiles (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.core-permissions.external-master-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.delete',
                path: '/profiles/others-owned/external-master-profile/delete',
                displayOrder: 4,
                required: false,
                featureId: OthersExternalMasterProfileFeatureId.id,
            },
        });


        //  -- User-Owned Internal Master Profile Other Permissions Actions
        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.import.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute import operation',
                urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.import.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-master-profile.import.execute',
                path: '/profiles/user-owned/internal-master-profile/import/execute',
                displayOrder: 1,
                required: false,
                featureId: UserInternalImportFeatureId.id,
            },
        }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unarchive.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute unarchive operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unarchive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.unarchive.execute',
                    path: '/profiles/user-owned/internal-master-profile/unarchive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalUnarchiveFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.deactivate.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute deactivate operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.deactivate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.deactivate.execute',
                    path: '/profiles/user-owned/internal-master-profile/deactivate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalDeactivateFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.bulk-edit.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute bulk edit operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.bulk-edit.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.bulk-edit.execute',
                    path: '/profiles/user-owned/internal-master-profile/bulk-edit/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalBulkEditFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.clone.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute clone operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.clone.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.clone.execute',
                    path: '/profiles/user-owned/internal-master-profile/clone/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalCloneFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.activate.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute activate operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.activate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.activate.execute',
                    path: '/profiles/user-owned/internal-master-profile/activate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalActivateFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.archive.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute archive operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.archive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.archive.execute',
                    path: '/profiles/user-owned/internal-master-profile/archive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalArchiveFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unfreeze.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute unfreeze operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.unfreeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.unfreeze.execute',
                    path: '/profiles/user-owned/internal-master-profile/unfreeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalUnfreezeFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.freeze.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute freeze operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.freeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.freeze.execute',
                    path: '/profiles/user-owned/internal-master-profile/freeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalFreezeFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.reset-password.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute reset password operation',
                    urn: 'global-settings.profiles:owned-by-user.internal-master-profile.other-permissions.reset-password.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-master-profile.reset-password.execute',
                    path: '/profiles/user-owned/internal-master-profile/reset-password/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalResetPasswordFeatureId.id,
                },
            }),

            // -- User-Owned External Master Profile Other Permissions Actions

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.import.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute import operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.import.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.import.execute',
                    path: '/profiles/user-owned/external-master-profile/import/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalImportFeatureId.id,
                },
            }),


            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unarchive.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute unarchive operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unarchive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.unarchive.execute',
                    path: '/profiles/user-owned/external-master-profile/unarchive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalUnarchiveFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.deactivate.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute deactivate operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.deactivate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.deactivate.execute',
                    path: '/profiles/user-owned/external-master-profile/deactivate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalDeactivateFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.bulk-edit.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute bulk edit operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.bulk-edit.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.bulk-edit.execute',
                    path: '/profiles/user-owned/external-master-profile/bulk-edit/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalBulkEditFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.clone.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute clone operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.clone.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.clone.execute',
                    path: '/profiles/user-owned/external-master-profile/clone/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalCloneFeatureId.id,
                },
            }),


            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.activate.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute activate operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.activate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.activate.execute',
                    path: '/profiles/user-owned/external-master-profile/activate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalActivateFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.archive.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute archive operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.archive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.archive.execute',
                    path: '/profiles/user-owned/external-master-profile/archive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalArchiveFeatureId.id,
                },
            }),

            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unfreeze.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute unfreeze operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.unfreeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.unfreeze.execute',
                    path: '/profiles/user-owned/external-master-profile/unfreeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalUnfreezeFeatureId.id,
                },
            }),


            await prisma.accessAction.upsert({
                where: {
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.freeze.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute freeze operation',
                    urn: 'global-settings.profiles:owned-by-user.external-master-profile.other-permissions.freeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-master-profile.freeze.execute',
                    path: '/profiles/user-owned/external-master-profile/freeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalFreezeFeatureId.id,
                },
            }),




            //   -- Others-Owned Internal Master Profile Other Permissions Actions
            await prisma.accessAction.upsert({
                where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.import.execute' },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute import operation (others)',
                    urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.import.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.others-owned.internal-master-profile.import.execute',
                    path: '/profiles/others-owned/internal-master-profile/import/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: OthersInternalImportFeatureId.id,
                },
            });

        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unarchive.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute unarchive operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unarchive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.unarchive.execute',
                path: '/profiles/others-owned/internal-master-profile/unarchive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalUnarchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.deactivate.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute deactivate operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.deactivate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.deactivate.execute',
                path: '/profiles/others-owned/internal-master-profile/deactivate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalDeactivateFeatureId.id,
            },
        });


        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.bulk-edit.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute bulk edit operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.bulk-edit.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.bulk-edit.execute',
                path: '/profiles/others-owned/internal-master-profile/bulk-edit/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalBulkEditFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.clone.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute clone operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.clone.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.clone.execute',
                path: '/profiles/others-owned/internal-master-profile/clone/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalCloneFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.activate.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute activate operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.activate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.activate.execute',
                path: '/profiles/others-owned/internal-master-profile/activate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalActivateFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.archive.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute archive operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.archive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.archive.execute',
                path: '/profiles/others-owned/internal-master-profile/archive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalArchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unfreeze.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute unfreeze operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.unfreeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.unfreeze.execute',
                path: '/profiles/others-owned/internal-master-profile/unfreeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalUnfreezeFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.freeze.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute freeze operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.freeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.freeze.execute',
                path: '/profiles/others-owned/internal-master-profile/freeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalFreezeFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.reset-password.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute reset password operation (others)',
                urn: 'global-settings.profiles:owned-by-others.internal-master-profile.other-permissions.reset-password.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-master-profile.reset-password.execute',
                path: '/profiles/others-owned/internal-master-profile/reset-password/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalResetPasswordFeatureId.id,
            },
        });

        //  -- Others-Owned External Master Profile Other Permissions Actions

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.import.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute import operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.import.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.import.execute',
                path: '/profiles/others-owned/external-master-profile/import/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalImportFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unarchive.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute unarchive operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unarchive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.unarchive.execute',
                path: '/profiles/others-owned/external-master-profile/unarchive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalUnarchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.deactivate.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute deactivate operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.deactivate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.deactivate.execute',
                path: '/profiles/others-owned/external-master-profile/deactivate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalDeactivateFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.bulk-edit.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute bulk edit operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.bulk-edit.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.bulk-edit.execute',
                path: '/profiles/others-owned/external-master-profile/bulk-edit/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalBulkEditFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.clone.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute clone operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.clone.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.clone.execute',
                path: '/profiles/others-owned/external-master-profile/clone/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalCloneFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.activate.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute activate operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.activate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.activate.execute',
                path: '/profiles/others-owned/external-master-profile/activate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalActivateFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.archive.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute archive operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.archive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.archive.execute',
                path: '/profiles/others-owned/external-master-profile/archive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalArchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unfreeze.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute unfreeze operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.unfreeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.unfreeze.execute',
                path: '/profiles/others-owned/external-master-profile/unfreeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalUnfreezeFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.freeze.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute freeze operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.freeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.freeze.execute',
                path: '/profiles/others-owned/external-master-profile/freeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalFreezeFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.reset-password.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute reset password operation (others)',
                urn: 'global-settings.profiles:owned-by-others.external-master-profile.other-permissions.reset-password.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-master-profile.reset-password.execute',
                path: '/profiles/others-owned/external-master-profile/reset-password/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalResetPasswordFeatureId.id,
            },
        });








        logger.info('Access Management: Feature Groups seeding complete.');
    } catch (error) {
        logger.error('Error seeding Access Management: Feature Groups', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();