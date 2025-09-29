import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

const identifierType = [
  {
    id: 1,
    name: 'Tipalti',
    isActive: true
  }
];

async function loadIdentifierTypeData() {
  try {
    logger.info('Seeding IdentifierTypeData...');
    await Promise.all(
      identifierType.map(async (type) => {
        if (type.name) {
          await prisma.identifierType.upsert({
            where: { id: type.id },
            update: {},
            create: {
              name: type.name,
              isActive: type.isActive
            },
          });
        }
      }),
    );

    logger.info('Identifiertype seeded successfully.');
  } catch (error) {
    logger.error('Error in inserting data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

loadIdentifierTypeData();
