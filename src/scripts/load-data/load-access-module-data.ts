import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

async function main() {
  try {
    logger.info('Seeding Access Management: Modules...');

    // 1. Ensure system profile exists (id = 1)
    const systemProfile = await prisma.profile.upsert({
      where: { id: 1 },
      update: {
        updatedAt: new Date(),
        updatedBy: 1,
        firstName: 'System',
        lastName: 'Administrator',
        identityId: 'system@example.com',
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

    // 2. Insert all modules and submodules
    logger.info('Inserting modules...');
    
    // Helper for layout models
    const cardLayout = { allowSelectAll: true, expandable: true, defaultExpanded: true };
    const tabLayout = { type: 'tabs' };

    // Top-level modules
    const modulesData = [
      {
        name: 'Home', 
        urn: 'home', 
        description: 'Home dashboard and overview', 
        displayOrder: 1, 
        icon: 'menu/home', 
        path: '/home',
      },
      {
        name: 'Global Settings', 
        urn: 'global-settings', 
        description: 'Global system settings and configuration', 
        displayOrder: 2, 
        icon: 'menu/globalSettings', 
        path: '/global-settings',
      },
      {
        name: 'Client Settings', 
        urn: 'client-settings', 
        description: 'Client-specific settings and configuration', 
        displayOrder: 3, 
        icon: 'menu/client-settings', 
        path: '/client-settings',
      },
      {
        name: 'Profiles', 
        urn: 'profiles', 
        description: 'User and entity profiles management', 
        displayOrder: 4, 
        icon: 'menu/profiles', 
        path: '/profiles',
      },
      {
        name: 'Reports', 
        urn: 'reports', 
        description: 'Reports and analytics', 
        displayOrder: 5, 
        icon: 'menu/reports', 
        path: '/reports',
      },
      {
        name: 'Budget', 
        urn: 'budget', 
        description: 'Budget planning and management', 
        displayOrder: 6, 
        icon: 'menu/budget', 
        path: '/budget',
      },
      {
        name: 'Vendor Master Profile', 
        urn: 'vendor-master-profile', 
        description: 'Vendor master profile management', 
        displayOrder: 7, 
        icon: 'menu/vendor', 
        path: '/vendor-master-profile',
      },
      {
        name: 'Engagements', 
        urn: 'engagements', 
        description: 'Engagement management', 
        displayOrder: 8, 
        icon: 'menu/engagements', 
        path: '/engagements',
      },
    ];

    // Insert top-level modules
    const moduleIdMap: Record<string, number> = {};
    for (const mod of modulesData) {
      try {
        const created = await prisma.accessModule.upsert({
          where: { urn: mod.urn },
          update: {
            updatedAt: new Date(),
            updatedBy: 1,
            name: mod.name,
            description: mod.description,
            state: 'ACTIVE',
            displayOrder: mod.displayOrder,
            icon: mod.icon,
            path: mod.path,
            hasChildren: ['global-settings', 'client-settings'].includes(mod.urn),
            childrenDisplayLayoutType: 'SEGMENT',
            featureGroupDisplayLayoutType: 'TAB',
          },
          create: {
            createdAt: new Date(),
            createdBy: 1,
            updatedAt: new Date(),
            updatedBy: 1,
            type: 'PRE_DEFINED',
            name: mod.name,
            urn: mod.urn,
            description: mod.description,
            state: 'ACTIVE',
            displayOrder: mod.displayOrder,
            icon: mod.icon,
            path: mod.path,
            hasChildren: ['global-settings', 'client-settings'].includes(mod.urn),
            childrenDisplayLayoutType: 'SEGMENT',
            featureGroupDisplayLayoutType: 'TAB',
          },
        });
        moduleIdMap[mod.urn] = created.id;
        logger.info(`Module '${mod.name}' seeded successfully`);
      } catch (error) {
        logger.error(`Error seeding module '${mod.name}':`, error);
        throw error;
      }
    }

    // Submodules for Client Settings
    logger.info('Inserting Client Settings submodules...');
    const clientSettingsSubmodules = [
      { 
        name: 'Functional Areas & Roles', 
        urn: 'client-settings.functional-area-role', 
        description: 'Client functional area and role management', 
        displayOrder: 1, 
        path: '/client-settings/functional-area-role', 
        hasChildren: true 
      },
      { 
        name: 'Permissions', 
        urn: 'client-settings.permissions', 
        description: 'Client permissions management', 
        displayOrder: 2, 
        path: '/client-settings/permissions', 
        hasChildren: false 
      },
      { 
        name: 'Permission Groups', 
        urn: 'client-settings.permission-groups', 
        description: 'Client permission groups management', 
        displayOrder: 3, 
        path: '/client-settings/permission-groups', 
        hasChildren: true 
      },
      { 
        name: 'Profiles', 
        urn: 'client-settings.profiles', 
        description: 'Client profiles management', 
        displayOrder: 4, 
        path: '/client-settings/profiles', 
        hasChildren: true 
      },
      { 
        name: 'Product', 
        urn: 'client-settings.product', 
        description: 'Client product management', 
        displayOrder: 5, 
        path: '/client-settings/product', 
        hasChildren: true 
      },
      { 
        name: 'Topic', 
        urn: 'client-settings.topic', 
        description: 'Client topic management', 
        displayOrder: 6, 
        path: '/client-settings/topic', 
        hasChildren: true 
      },
      { 
        name: 'Content', 
        urn: 'client-settings.content', 
        description: 'Client content management', 
        displayOrder: 7, 
        path: '/client-settings/content', 
        hasChildren: true 
      },
    ];
    
    for (const sub of clientSettingsSubmodules) {
      try {
        await prisma.accessModule.upsert({
          where: { urn: sub.urn },
          update: {
            updatedAt: new Date(),
            updatedBy: 1,
            name: sub.name,
            description: sub.description,
            state: 'ACTIVE',
            displayOrder: sub.displayOrder,
            icon: '',
            path: sub.path,
            parentId: moduleIdMap['client-settings'],
            level: 1,
            hasChildren: sub.hasChildren,
            childrenDisplayLayoutType: 'CARD',
            childrenDisplayLayoutModel: JSON.stringify(cardLayout),
            featureGroupDisplayLayoutType: 'SEGMENT',
            featureGroupDisplayLayoutModel: JSON.stringify(tabLayout),
          },
          create: {
            createdAt: new Date(),
            createdBy: 1,
            updatedAt: new Date(),
            updatedBy: 1,
            type: 'PRE_DEFINED',
            name: sub.name,
            urn: sub.urn,
            description: sub.description,
            state: 'ACTIVE',
            displayOrder: sub.displayOrder,
            icon: '',
            path: sub.path,
            parentId: moduleIdMap['client-settings'],
            level: 1,
            hasChildren: sub.hasChildren,
            childrenDisplayLayoutType: 'CARD',
            childrenDisplayLayoutModel: JSON.stringify(cardLayout),
            featureGroupDisplayLayoutType: 'SEGMENT',
            featureGroupDisplayLayoutModel: JSON.stringify(tabLayout),
          },
        });
        logger.info(`Client Settings submodule '${sub.name}' seeded successfully`);
      } catch (error) {
        logger.error(`Error seeding Client Settings submodule '${sub.name}':`, error);
        throw error;
      }
    }

    // Submodules for Global Settings
    logger.info('Inserting Global Settings submodules...');
    const globalSettingsSubmodules = [
      { 
        name: 'Client', 
        urn: 'global-settings.client-management', 
        description: 'Client management settings', 
        displayOrder: 1, 
        path: '/global-settings/client-management', 
        hasChildren: true 
      },
      { 
        name: 'Functional Areas & Roles', 
        urn: 'global-settings.functional-area-role', 
        description: 'Global functional area and role management', 
        displayOrder: 2, 
        path: '/global-settings/functional-area-role', 
        hasChildren: true 
      },
      { 
        name: 'Permission', 
        urn: 'global-settings.permission-management', 
        description: 'Global permission management', 
        displayOrder: 3, 
        path: '/global-settings/permission-management', 
        hasChildren: true 
      },
      { 
        name: 'Permission Groups', 
        urn: 'global-settings.permission-groups-management', 
        description: 'Global permission groups management', 
        displayOrder: 4, 
        path: '/global-settings/permission-groups-management', 
        hasChildren: true 
      },
      { 
        name: 'Profiles', 
        urn: 'global-settings.profiles', 
        description: 'Global profile management', 
        displayOrder: 5, 
        path: '/global-settings/profiles', 
        hasChildren: true 
      },
      { 
        name: 'Service Type', 
        urn: 'global-settings.service-type', 
        description: 'Global service type management', 
        displayOrder: 6, 
        path: '/global-settings/service-type', 
        hasChildren: true 
      },
      { 
        name: 'Service Offering', 
        urn: 'global-settings.service-offering', 
        description: 'Global service offering management', 
        displayOrder: 7, 
        path: '/global-settings/service-offering', 
        hasChildren: true 
      },
    ];
    
    for (const sub of globalSettingsSubmodules) {
      try {
        await prisma.accessModule.upsert({
          where: { urn: sub.urn },
          update: {
            updatedAt: new Date(),
            updatedBy: 1,
            name: sub.name,
            description: sub.description,
            state: 'ACTIVE',
            displayOrder: sub.displayOrder,
            icon: '',
            path: sub.path,
            parentId: moduleIdMap['global-settings'],
            level: 1,
            hasChildren: sub.hasChildren,
            childrenDisplayLayoutType: 'CARD',
            childrenDisplayLayoutModel: JSON.stringify(cardLayout),
            featureGroupDisplayLayoutType: 'SEGMENT',
            featureGroupDisplayLayoutModel: JSON.stringify(tabLayout),
          },
          create: {
            createdAt: new Date(),
            createdBy: 1,
            updatedAt: new Date(),
            updatedBy: 1,
            type: 'PRE_DEFINED',
            name: sub.name,
            urn: sub.urn,
            description: sub.description,
            state: 'ACTIVE',
            displayOrder: sub.displayOrder,
            icon: '',
            path: sub.path,
            parentId: moduleIdMap['global-settings'],
            level: 1,
            hasChildren: sub.hasChildren,
            childrenDisplayLayoutType: 'CARD',
            childrenDisplayLayoutModel: JSON.stringify(cardLayout),
            featureGroupDisplayLayoutType: 'SEGMENT',
            featureGroupDisplayLayoutModel: JSON.stringify(tabLayout),
          },
        });
        logger.info(`Global Settings submodule '${sub.name}' seeded successfully`);
      } catch (error) {
        logger.error(`Error seeding Global Settings submodule '${sub.name}':`, error);
        throw error;
      }
    }

    // 3. Insert placements for all modules
    logger.info('Inserting placements for all modules...');
    const allModules = await prisma.accessModule.findMany({
      select: { id: true, name: true }
    });
    
    let placementCount = 0;
    for (const mod of allModules) {
      try {
        // Check if placement already exists
        const existingPlacement = await prisma.accessModulePlacement.findFirst({
          where: {
            moduleId: mod.id,
            placement: 'GLOBAL_SETTINGS'
          }
        });

        if (!existingPlacement) {
          await prisma.accessModulePlacement.create({
            data: {
              moduleId: mod.id,
              placement: 'GLOBAL_SETTINGS',
              createdAt: new Date(),
              createdBy: 1,
              updatedAt: new Date(),
              updatedBy: 1,
            },
          });
          placementCount++;
        }
      } catch (error) {
        logger.error(`Error creating placement for module '${mod.name}':`, error);
        throw error;
      }
    }
    
    logger.info(`${placementCount} new placements created`);
    logger.info('Access Management: Modules seeding completed successfully.');
    
  } catch (error) {
    logger.error('Error seeding Access Management: Modules', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Execute the seeding
main()
  .then(() => {
    logger.info('Seeding script completed');
    process.exit(0);
  })
  .catch((error) => {
    logger.error('Seeding script failed:', error);
    process.exit(1);
  });