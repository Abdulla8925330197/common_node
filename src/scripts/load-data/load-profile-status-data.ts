import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

const statuses = [
  {
    statusName: 'Active',
    deleteStatus: false,
    createdBy: 1,
    updatedBy: 1,
  },
  {
    statusName: 'Inactive',
    deleteStatus: false,
    createdBy: 1,
    updatedBy: 1,
  },
  {
    statusName: 'Draft',
    deleteStatus: false,
    createdBy: 1,
    updatedBy: 1,
  },
];

async function loadCommonStatusData() {
  try {
    logger.info('Seeding status data...');

    //updating InActive status to Inactive
    const existingStatus = await prisma.profileStatus.findUnique({
      where: { statusName: 'InActive' },
    });

    if(existingStatus){
      await prisma.profileStatus.update({
        where: { id: existingStatus.id },
        data: { statusName: 'Inactive', updatedBy: 1 },
      });
    }

    await Promise.all(
      statuses.map(async (status) => {
        await prisma.profileStatus.upsert({
          where: { statusName: status.statusName },
          update: {
            deleteStatus: status.deleteStatus
          },
          create: {
            statusName: status.statusName,
            deleteStatus: status.deleteStatus,
            createdBy: status.createdBy,
            updatedBy: status.updatedBy,
          },
        });
      }),
    );
    logger.info('Status details seeded successfully.');
  } catch (error) {
    logger.error('Error inserting data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

loadCommonStatusData();
