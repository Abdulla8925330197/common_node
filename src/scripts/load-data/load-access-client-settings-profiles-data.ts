import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

async function main() {
    try {
        logger.info('Seeding Access Management: Feature Groups, Features, and Actions...');

        /// 1. Ensure system profile exists (id = 1)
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

        const ClientSettingsProfilesModuleId = await prisma.accessModule.findUnique({
            where: { urn: 'client-settings.profiles' }
        });
        if (!ClientSettingsProfilesModuleId) throw new Error('Profile Management module not found');

        // --- Profile MANAGEMENT ---
        logger.info('Creating Profile Management feature groups...');


        // Root feature groups

        // --- Root Feature Groups: Owned by - User ---
        const UserRootFG = await prisma.accessFeatureGroup.upsert({
            where: { urn: 'client-settings.profiles:owned-by-user' },
            update: {}, // do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Owned by - User',
                urn: 'client-settings.profiles:owned-by-user',
                description: 'Profiles owned by internal user',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ClientSettingsProfilesModuleId.id,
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
            where: { urn: 'client-settings.profiles:owned-by-others' },
            update: {}, // do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Owned by - Others',
                urn: 'client-settings.profiles:owned-by-others',
                description: 'Profiles owned by external or delegated users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ClientSettingsProfilesModuleId.id,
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

        // --- Child Feature Group: Internal Profile ---
        const ProfilesUserInternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Profile',
                urn: 'client-settings.profiles:owned-by-user.internal-profile',
                description: 'Internal Profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ClientSettingsProfilesModuleId.id,           // Replace with your module object reference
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

        // --- Child Feature Group: External Profile ---
        const ProfilesUserExternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External Profile',
                urn: 'client-settings.profiles:owned-by-user.external-profile',
                description: 'External Profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ClientSettingsProfilesModuleId.id,           // Replace with your module object reference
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

        // --- Child Feature Group: Internal Profile (owned by Others) ---
        const ProfilesOthersInternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Profile',
                urn: 'client-settings.profiles:owned-by-others.internal-profile',
                description: 'Internal Profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ClientSettingsProfilesModuleId.id,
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

        // --- Child Feature Group: External Profile (owned by Others) ---
        const ProfilesOthersExternalChildFG = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile',
            },
            update: {}, // Do not update if exists
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External Profile',
                urn: 'client-settings.profiles:owned-by-others.external-profile',
                description: 'External Profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ClientSettingsProfilesModuleId.id,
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

        // -- Grandchild Feature Groups for Internal and External Profiles

        //   -- User-Owned Internal Profile sub-groups
        const ProfilesUserInternalCorePermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: { urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions',
                description: 'Core permissions for internal profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ClientSettingsProfilesModuleId.id,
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
            where: { urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions',
                description: 'Additional permissions for internal profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ClientSettingsProfilesModuleId.id,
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

        //   -- User-Owned External Profile sub-groups
        const ProfilesUserExternalCorePermissionsGroup = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions',
                description: 'Core permissions for external profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ClientSettingsProfilesModuleId.id,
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
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions',
                description: 'Additional permissions for external profiles owned by users',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ClientSettingsProfilesModuleId.id,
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




        // -- Others-Owned Internal Profile sub-groups(here)
        const ProfilesOthersInternalCorePermissionsGroupId = await prisma.accessFeatureGroup.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions',
            },
            update: {}, // No update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions',
                description: 'Core permissions for internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ClientSettingsProfilesModuleId.id,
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
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions',
            },
            update: {}, // No update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions',
                description: 'Additional permissions for internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ClientSettingsProfilesModuleId.id,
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Core Feature Permissions',
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions',
                description: 'Core permissions for external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                moduleId: ClientSettingsProfilesModuleId.id,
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Other Permissions',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions',
                description: 'Additional permissions for external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                moduleId: ClientSettingsProfilesModuleId.id,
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
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile',
            },
            update: {}, // no update logic as per your requirement
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Profile',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile',
                description: 'Manage internal profiles owned by current user',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.internal-profile',
                icon: 'profile',
                path: '/profiles/user-owned/internal-profile',
                required: false,
                featureGroupId: ProfilesUserInternalCorePermissionsGroupId.id, // Make sure this is declared and set earlier
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalMasterProfileFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile',
            },
            update: {}, // no update block as per your request
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External  Profile',
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile',
                description: 'Manage external profiles owned by current user',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.external-profile',
                icon: 'profile',
                path: '/profiles/user-owned/external-profile',
                required: false,
                featureGroupId: ProfilesUserExternalCorePermissionsGroup.id, // 👈 make sure this is already fetched/declared
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        // Internal Profile (Others-Owned)
        const OthersInternalMasterProfileFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Internal Profile',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile',
                description: 'Manage internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.internal-profile',
                icon: 'profile',
                path: '/profiles/others-owned/internal-profile',
                required: false,
                featureGroupId: ProfilesOthersInternalCorePermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        // External Profile (Others-Owned)
        const OthersExternalMasterProfileFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'External Profile',
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile',
                description: 'Manage external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.external-profile',
                icon: 'profile',
                path: '/profiles/others-owned/external-profile',
                required: false,
                featureGroupId: ProfilesOthersExternalCorePermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        //   -- User-Owned Internal Profile Other Permissions
        const UserInternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.import',
                description: 'Import internal profiles',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.internal-profile.import',
                icon: 'import',
                path: '/profiles/user-owned/internal-profile/import',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id, // ensure `.id` is fetched correctly
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unarchive',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unarchive',
                description: 'Unarchive internal profiles',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.user-owned.internal-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/user-owned/internal-profile/unarchive',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.deactivate',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.deactivate',
                description: 'Deactivate internal profiles',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.user-owned.internal-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/user-owned/internal-profile/deactivate',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.edit-own-profile',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit Own Profile',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.edit-own-profile',
                description: 'Deactivate internal profiles',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.user-owned.internal-profile.edit-own-profile',
                icon: 'edit-own-profile',
                path: '/profiles/user-owned/internal-profile/edit-own-profile',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.login-as-another-user',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Login as Another user',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.login-as-another-user',
                description: 'Login as another user internal profiles',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.user-owned.internal-profile.login-as-another-user',
                icon: 'login-as-another-user',
                path: '/profiles/user-owned/internal-profile/login-as-another-user',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });


        const UserInternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.activate',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.activate',
                description: 'Activate internal profiles',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.user-owned.internal-profile.activate',
                icon: 'activate',
                path: '/profiles/user-owned/internal-profile/activate',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.archive',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.archive',
                description: 'Archive internal profiles',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.user-owned.internal-profile.archive',
                icon: 'archive',
                path: '/profiles/user-owned/internal-profile/archive',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unfreeze',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unfreeze',
                description: 'Unfreeze internal profiles',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.user-owned.internal-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/user-owned/internal-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserInternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.freeze',
            },
            update: {}, // skip update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.freeze',
                description: 'Freeze internal profiles',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.user-owned.internal-profile.freeze',
                icon: 'freeze',
                path: '/profiles/user-owned/internal-profile/freeze',
                required: false,
                featureGroupId: ProfilesUserInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        //  -- User-Owned External Profile Other Permissions (Same as Internal)
        const UserExternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.import',
                description: 'Import external profiles',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.user-owned.external-profile.import',
                icon: 'import',
                path: '/profiles/user-owned/external-profile/import',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unarchive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unarchive',
                description: 'Unarchive external profiles',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.user-owned.external-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/user-owned/external-profile/unarchive',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.deactivate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.deactivate',
                description: 'Deactivate external profiles',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.user-owned.external-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/user-owned/external-profile/deactivate',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-master-profile.other-permissions.login-as-another-user',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Login as Another user',
                urn: 'client-settings.profiles:owned-by-user.external-master-profile.other-permissions.login-as-another-user',
                description: 'Login as Another user external master profiles',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.user-owned.external-master-profile.login-as-another-user',
                icon: 'login-as-another-user',
                path: '/profiles/user-owned/external-master-profile/login-as-another-user',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.edit-own-profile',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit Own Profile',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.edit-own-profile',
                description: 'Edit Own Profile external profiles',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.user-owned.external-profile.edit-own-profile',
                icon: 'edit-own-profile',
                path: '/profiles/user-owned/external-profile/edit-own-profile',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.activate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.activate',
                description: 'Activate external profiles',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.user-owned.external-profile.activate',
                icon: 'activate',
                path: '/profiles/user-owned/external-profile/activate',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.archive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.archive',
                description: 'Archive external profiles',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.user-owned.external-profile.archive',
                icon: 'archive',
                path: '/profiles/user-owned/external-profile/archive',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unfreeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unfreeze',
                description: 'Unfreeze external profiles',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.user-owned.external-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/user-owned/external-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const UserExternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.freeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.freeze',
                description: 'Freeze external profiles',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.user-owned.external-profile.freeze',
                icon: 'freeze',
                path: '/profiles/user-owned/external-profile/freeze',
                required: false,
                featureGroupId: ProfilesUserExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });


        // -- Others-Owned Internal Profile Other Permissions
        const OthersInternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.import',
                description: 'Import internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.internal-profile.import',
                icon: 'import',
                path: '/profiles/others-owned/internal-profile/import',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unarchive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unarchive',
                description: 'Unarchive internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.others-owned.internal-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/others-owned/internal-profile/unarchive',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.deactivate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.deactivate',
                description: 'Deactivate internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.others-owned.internal-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/others-owned/internal-profile/deactivate',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.edit-own-profile',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit Own Profile',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.edit-own-profile',
                description: 'Edit Own Profilet internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.others-owned.internal-profile.edit-own-profile',
                icon: 'edit-own-profile',
                path: '/profiles/others-owned/internal-profile/edit-own-profile',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.login-as-another-user',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Login as Another User',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.login-as-another-user',
                description: 'Login as Another User internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.others-owned.internal-profile.login-as-another-user',
                icon: 'login-as-another-user',
                path: '/profiles/others-owned/internal-profile/login-as-another-user',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.activate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.activate',
                description: 'Activate internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.others-owned.internal-profile.activate',
                icon: 'activate',
                path: '/profiles/others-owned/internal-profile/activate',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.archive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.archive',
                description: 'Archive internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.others-owned.internal-profile.archive',
                icon: 'archive',
                path: '/profiles/others-owned/internal-profile/archive',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unfreeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unfreeze',
                description: 'Unfreeze internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.others-owned.internal-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/others-owned/internal-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersInternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.freeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.freeze',
                description: 'Freeze internal profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.others-owned.internal-profile.freeze',
                icon: 'freeze',
                path: '/profiles/others-owned/internal-profile/freeze',
                required: false,
                featureGroupId: ProfilesOthersInternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        //   -- Others-Owned External Profile Other Permissions

        const OthersExternalImportFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.import',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Import',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.import',
                description: 'Import external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 1,
                permissionKey: 'profiles.others-owned.external-profile.import',
                icon: 'import',
                path: '/profiles/others-owned/external-profile/import',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalUnarchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unarchive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unarchive',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unarchive',
                description: 'Unarchive external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 2,
                permissionKey: 'profiles.others-owned.external-profile.unarchive',
                icon: 'unarchive',
                path: '/profiles/others-owned/external-profile/unarchive',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalDeactivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.deactivate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Deactivate',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.deactivate',
                description: 'Deactivate external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 3,
                permissionKey: 'profiles.others-owned.external-profile.deactivate',
                icon: 'deactivate',
                path: '/profiles/others-owned/external-profile/deactivate',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalBulkEditFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.edit-own-profile',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit Own Profile',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.edit-own-profile',
                description: 'Edit Own Profile  external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 4,
                permissionKey: 'profiles.others-owned.external-profile.edit-own-profile',
                icon: 'edit-own-profile',
                path: '/profiles/others-owned/external-profile/edit-own-profile',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalCloneFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.login-as-another-user',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Login as Another user',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.login-as-another-user',
                description: 'Login as Another user external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 5,
                permissionKey: 'profiles.others-owned.external-profile.login-as-another-user',
                icon: 'login-as-another-user',
                path: '/profiles/others-owned/external-profile/login-as-another-user',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalActivateFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.activate',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Activate',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.activate',
                description: 'Activate external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 6,
                permissionKey: 'profiles.others-owned.external-profile.activate',
                icon: 'activate',
                path: '/profiles/others-owned/external-profile/activate',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalArchiveFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.archive',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Archive',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.archive',
                description: 'Archive external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 7,
                permissionKey: 'profiles.others-owned.external-profile.archive',
                icon: 'archive',
                path: '/profiles/others-owned/external-profile/archive',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalUnfreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unfreeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Unfreeze',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unfreeze',
                description: 'Unfreeze external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 8,
                permissionKey: 'profiles.others-owned.external-profile.unfreeze',
                icon: 'unfreeze',
                path: '/profiles/others-owned/external-profile/unfreeze',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        const OthersExternalFreezeFeatureId = await prisma.accessFeature.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.freeze',
            },
            update: {}, // no update
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Freeze',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.freeze',
                description: 'Freeze external profiles owned by others',
                state: 'ACTIVE',
                displayOrder: 9,
                permissionKey: 'profiles.others-owned.external-profile.freeze',
                icon: 'freeze',
                path: '/profiles/others-owned/external-profile/freeze',
                required: false,
                featureGroupId: ProfilesOthersExternalOtherPermissionsGroupId.id,
                actionDisplayLayoutType: 'NAMED',
                actionDisplayLayoutModel: null,
            },
        });

        // -- Profiles AccessAction INSERT Script
        //     -- This script creates AccessAction records for the profiles module based on the features defined


        //  -- User-Owned Internal Profile Core Actions (Note: Add is disabled as per comment)
        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.add',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Add',
                description: 'Add internal profile details',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.add',
                property: 'add',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-profile.add',
                path: '/profiles/user-owned/internal-profile/add',
                displayOrder: 1,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View internal profile details',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-profile.view',
                path: '/profiles/user-owned/internal-profile/view',
                displayOrder: 1,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit internal profile information',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-profile.edit',
                path: '/profiles/user-owned/internal-profile/edit',
                displayOrder: 2,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete internal profiles',
                urn: 'client-settings.profiles:owned-by-user.internal-profile.core-permissions.internal-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-profile.delete',
                path: '/profiles/user-owned/internal-profile/delete',
                displayOrder: 3,
                required: false,
                featureId: UserInternalMasterProfileFeatureId.id,
            },
        });


        //  -- User-Owned External Profile Core Actions (Note: Add is disabled as per comment)
        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.add',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Add',
                description: 'Add external profile details',
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.add',
                property: 'add',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-profile.add',
                path: '/profiles/user-owned/external-profile/add',
                displayOrder: 1,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View external profile details',
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-profile.view',
                path: '/profiles/user-owned/external-profile/view',
                displayOrder: 1,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit external profile information',
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-profile.edit',
                path: '/profiles/user-owned/external-profile/edit',
                displayOrder: 2,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete external profiles',
                urn: 'client-settings.profiles:owned-by-user.external-profile.core-permissions.external-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.external-profile.delete',
                path: '/profiles/user-owned/external-profile/delete',
                displayOrder: 3,
                required: false,
                featureId: UserExternalMasterProfileFeatureId.id,
            },
        });


        // -- Others-Owned Internal Master Profile Core Actions

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.add',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Add',
                description: 'Add internal profile details (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.add',
                property: 'add',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.add',
                path: '/profiles/others-owned/internal-profile/add',
                displayOrder: 2,
                required: false,
                featureId: OthersInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View internal profile details (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.view',
                path: '/profiles/others-owned/internal-profile/view',
                displayOrder: 2,
                required: false,
                featureId: OthersInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit internal profile information (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.edit',
                path: '/profiles/others-owned/internal-profile/edit',
                displayOrder: 3,
                required: false,
                featureId: OthersInternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete internal profiles (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.core-permissions.internal-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.delete',
                path: '/profiles/others-owned/internal-profile/delete',
                displayOrder: 4,
                required: false,
                featureId: OthersInternalMasterProfileFeatureId.id,
            },
        });



        // -- Others-Owned External Profile Core Actions
        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.add',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Add',
                description: 'add external profile details (others)',
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.add',
                property: 'Add',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.add',
                path: '/profiles/others-owned/external-profile/add',
                displayOrder: 2,
                required: false,
                featureId: OthersExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.view',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'View',
                description: 'View external profile details (others)',
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.view',
                property: 'view',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.view',
                path: '/profiles/others-owned/external-profile/view',
                displayOrder: 2,
                required: false,
                featureId: OthersExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.edit',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Edit',
                description: 'Edit external profile information (others)',
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.edit',
                property: 'edit',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.edit',
                path: '/profiles/others-owned/external-profile/edit',
                displayOrder: 3,
                required: false,
                featureId: OthersExternalMasterProfileFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.delete',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Delete',
                description: 'Delete external profiles (others)',
                urn: 'client-settings.profiles:owned-by-others.external-profile.core-permissions.external-profile.delete',
                property: 'delete',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.delete',
                path: '/profiles/others-owned/external-profile/delete',
                displayOrder: 4,
                required: false,
                featureId: OthersExternalMasterProfileFeatureId.id,
            },
        });


        //  -- User-Owned Internal Profile Other Permissions Actions
        prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.import.execute',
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
                urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.import.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.user-owned.internal-profile.import.execute',
                path: '/profiles/user-owned/internal-profile/import/execute',
                displayOrder: 1,
                required: false,
                featureId: UserInternalImportFeatureId.id,
            },
        }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unarchive.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unarchive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.unarchive.execute',
                    path: '/profiles/user-owned/internal-profile/unarchive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalUnarchiveFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.deactivate.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.deactivate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.deactivate.execute',
                    path: '/profiles/user-owned/internal-profile/deactivate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalDeactivateFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.edit-own-profile.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute edit own profile operation',
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.edit-own-profile.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.edit-own-profile.execute',
                    path: '/profiles/user-owned/internal-profile/edit-own-profile/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalBulkEditFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.login-as-another-user.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute Login as Another user operation',
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.login-as-another-user.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.login-as-another-user.execute',
                    path: '/profiles/user-owned/internal-profile/login-as-another-user/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalCloneFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.activate.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.activate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.activate.execute',
                    path: '/profiles/user-owned/internal-profile/activate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalActivateFeatureId.id,
                },
            }),


            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.archive.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.archive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.archive.execute',
                    path: '/profiles/user-owned/internal-profile/archive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalArchiveFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unfreeze.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.unfreeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.unfreeze.execute',
                    path: '/profiles/user-owned/internal-profile/unfreeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalUnfreezeFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.freeze.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.internal-profile.other-permissions.freeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.internal-profile.freeze.execute',
                    path: '/profiles/user-owned/internal-profile/freeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserInternalFreezeFeatureId.id,
                },
            }),



            // -- User-Owned External Profile Other Permissions Actions
            // -- User-Owned External Profile Other Permissions Actions
            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.import.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.import.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.import.execute',
                    path: '/profiles/user-owned/external-profile/import/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalImportFeatureId.id,
                },
            }),


            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unarchive.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unarchive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.unarchive.execute',
                    path: '/profiles/user-owned/external-profile/unarchive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalUnarchiveFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.deactivate.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.deactivate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.deactivate.execute',
                    path: '/profiles/user-owned/external-profile/deactivate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalDeactivateFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.login-as-another-user.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute login-as-another-user operation',
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.login-as-another-user.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.login-as-another-user.execute',
                    path: '/profiles/user-owned/external-profile/login-as-another-user/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalBulkEditFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.edit-own-profile.execute',
                },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute edit own profile operation',
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.edit-own-profile.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.edit-own-profile.execute',
                    path: '/profiles/user-owned/external-profile/edit-own-profile/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalCloneFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.activate.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.activate.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.activate.execute',
                    path: '/profiles/user-owned/external-profile/activate/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalActivateFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.archive.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.archive.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.archive.execute',
                    path: '/profiles/user-owned/external-profile/archive/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalArchiveFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unfreeze.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.unfreeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.unfreeze.execute',
                    path: '/profiles/user-owned/external-profile/unfreeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalUnfreezeFeatureId.id,
                },
            }),

            prisma.accessAction.upsert({
                where: {
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.freeze.execute',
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
                    urn: 'client-settings.profiles:owned-by-user.external-profile.other-permissions.freeze.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.user-owned.external-profile.freeze.execute',
                    path: '/profiles/user-owned/external-profile/freeze/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: UserExternalFreezeFeatureId.id,
                },
            }),



            //   -- Others-Owned Internal Profile Other Permissions Actions
            await prisma.accessAction.upsert({
                where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.import.execute' },
                update: {},
                create: {
                    createdAt: new Date(),
                    createdBy: 1,
                    updatedAt: new Date(),
                    updatedBy: 1,
                    type: 'PRE_DEFINED',
                    name: 'Execute',
                    description: 'Execute import operation (others)',
                    urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.import.execute',
                    property: 'execute',
                    valueType: 'BOOLEAN',
                    defaultValue: 'false',
                    state: 'ACTIVE',
                    permissionKey: 'profiles.others-owned.internal-profile.import.execute',
                    path: '/profiles/others-owned/internal-profile/import/execute',
                    displayOrder: 1,
                    required: false,
                    featureId: OthersInternalImportFeatureId.id,
                },
            });

        await prisma.accessAction.upsert({
            where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unarchive.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute unarchive operation (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unarchive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.unarchive.execute',
                path: '/profiles/others-owned/internal-profile/unarchive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalUnarchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.deactivate.execute',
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
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.deactivate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.deactivate.execute',
                path: '/profiles/others-owned/internal-profile/deactivate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalDeactivateFeatureId.id,
            },
        });


        await prisma.accessAction.upsert({
            where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.edit-own-profile.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute edit own profile operation (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.edit-own-profile.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.edit-own-profile.execute',
                path: '/profiles/others-owned/internal-profile/edit-own-profile/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalBulkEditFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.login-as-another-user.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute login as another user operation (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.login-as-another-user.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.login-as-another-user.execute',
                path: '/profiles/others-owned/internal-profile/login-as-another-user/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalCloneFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.activate.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute activate operation (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.activate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.activate.execute',
                path: '/profiles/others-owned/internal-profile/activate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalActivateFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.archive.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute archive operation (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.archive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.archive.execute',
                path: '/profiles/others-owned/internal-profile/archive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalArchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unfreeze.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute unfreeze operation (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.unfreeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.unfreeze.execute',
                path: '/profiles/others-owned/internal-profile/unfreeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalUnfreezeFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: { urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.freeze.execute' },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute freeze operation (others)',
                urn: 'client-settings.profiles:owned-by-others.internal-profile.other-permissions.freeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.internal-profile.freeze.execute',
                path: '/profiles/others-owned/internal-profile/freeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersInternalFreezeFeatureId.id,
            },
        });

        //  -- Others-Owned External Master Profile Other Permissions Actions

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.import.execute',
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.import.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.import.execute',
                path: '/profiles/others-owned/external-profile/import/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalImportFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unarchive.execute',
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unarchive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.unarchive.execute',
                path: '/profiles/others-owned/external-profile/unarchive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalUnarchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.deactivate.execute',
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.deactivate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.deactivate.execute',
                path: '/profiles/others-owned/external-profile/deactivate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalDeactivateFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.edit-own-profile.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute edit own profile operation (others)',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.edit-own-profile.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.edit-own-profile',
                path: '/profiles/others-owned/external-profile/edit-own-profile/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalBulkEditFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.login-as-another-user.execute',
            },
            update: {},
            create: {
                createdAt: new Date(),
                createdBy: 1,
                updatedAt: new Date(),
                updatedBy: 1,
                type: 'PRE_DEFINED',
                name: 'Execute',
                description: 'Execute login as another user operation (others)',
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.login-as-another-user.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.login-as-another-user.execute',
                path: '/profiles/others-owned/external-profile/login-as-another-user/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalCloneFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.activate.execute',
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.activate.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.activate.execute',
                path: '/profiles/others-owned/external-profile/activate/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalActivateFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.archive.execute',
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.archive.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.archive.execute',
                path: '/profiles/others-owned/external-profile/archive/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalArchiveFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unfreeze.execute',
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.unfreeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.unfreeze.execute',
                path: '/profiles/others-owned/external-profile/unfreeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalUnfreezeFeatureId.id,
            },
        });

        await prisma.accessAction.upsert({
            where: {
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.freeze.execute',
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
                urn: 'client-settings.profiles:owned-by-others.external-profile.other-permissions.freeze.execute',
                property: 'execute',
                valueType: 'BOOLEAN',
                defaultValue: 'false',
                state: 'ACTIVE',
                permissionKey: 'profiles.others-owned.external-profile.freeze.execute',
                path: '/profiles/others-owned/external-profile/freeze/execute',
                displayOrder: 1,
                required: false,
                featureId: OthersExternalFreezeFeatureId.id,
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