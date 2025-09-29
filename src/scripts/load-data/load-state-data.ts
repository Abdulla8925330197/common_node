import { PrismaClient } from '@prisma/client';
import logger from '../../libs/logger';

const prisma = new PrismaClient();

const states = [
  { name: 'Alabama', abbreviation: 'AL', createdBy: 1, updatedBy: 1 },
  { name: 'Alaska', abbreviation: 'AK', createdBy: 1, updatedBy: 1 },
  { name: 'Arizona', abbreviation: 'AZ', createdBy: 1, updatedBy: 1 },
  { name: 'Arkansas', abbreviation: 'AR', createdBy: 1, updatedBy: 1 },
  { name: 'California', abbreviation: 'CA', createdBy: 1, updatedBy: 1 },
  { name: 'Colorado', abbreviation: 'CO', createdBy: 1, updatedBy: 1 },
  { name: 'Connecticut', abbreviation: 'CT', createdBy: 1, updatedBy: 1 },
  { name: 'Delaware', abbreviation: 'DE', createdBy: 1, updatedBy: 1 },
  { name: 'Florida', abbreviation: 'FL', createdBy: 1, updatedBy: 1 },
  { name: 'Georgia', abbreviation: 'GA', createdBy: 1, updatedBy: 1 },
  { name: 'Hawaii', abbreviation: 'HI', createdBy: 1, updatedBy: 1 },
  { name: 'Idaho', abbreviation: 'ID', createdBy: 1, updatedBy: 1 },
  { name: 'Illinois', abbreviation: 'IL', createdBy: 1, updatedBy: 1 },
  { name: 'Indiana', abbreviation: 'IN', createdBy: 1, updatedBy: 1 },
  { name: 'Iowa', abbreviation: 'IA', createdBy: 1, updatedBy: 1 },
  { name: 'Kansas', abbreviation: 'KS', createdBy: 1, updatedBy: 1 },
  { name: 'Kentucky', abbreviation: 'KY', createdBy: 1, updatedBy: 1 },
  { name: 'Louisiana', abbreviation: 'LA', createdBy: 1, updatedBy: 1 },
  { name: 'Maine', abbreviation: 'ME', createdBy: 1, updatedBy: 1 },
  { name: 'Maryland', abbreviation: 'MD', createdBy: 1, updatedBy: 1 },
  { name: 'Massachusetts', abbreviation: 'MA', createdBy: 1, updatedBy: 1 },
  { name: 'Michigan', abbreviation: 'MI', createdBy: 1, updatedBy: 1 },
  { name: 'Minnesota', abbreviation: 'MN', createdBy: 1, updatedBy: 1 },
  { name: 'Mississippi', abbreviation: 'MS', createdBy: 1, updatedBy: 1 },
  { name: 'Missouri', abbreviation: 'MO', createdBy: 1, updatedBy: 1 },
  { name: 'Montana', abbreviation: 'MT', createdBy: 1, updatedBy: 1 },
  { name: 'Nebraska', abbreviation: 'NE', createdBy: 1, updatedBy: 1 },
  { name: 'Nevada', abbreviation: 'NV', createdBy: 1, updatedBy: 1 },
  { name: 'New Hampshire', abbreviation: 'NH', createdBy: 1, updatedBy: 1 },
  { name: 'New Jersey', abbreviation: 'NJ', createdBy: 1, updatedBy: 1 },
  { name: 'New Mexico', abbreviation: 'NM', createdBy: 1, updatedBy: 1 },
  { name: 'New York', abbreviation: 'NY', createdBy: 1, updatedBy: 1 },
  { name: 'North Carolina', abbreviation: 'NC', createdBy: 1, updatedBy: 1 },
  { name: 'North Dakota', abbreviation: 'ND', createdBy: 1, updatedBy: 1 },
  { name: 'Ohio', abbreviation: 'OH', createdBy: 1, updatedBy: 1 },
  { name: 'Oklahoma', abbreviation: 'OK', createdBy: 1, updatedBy: 1 },
  { name: 'Oregon', abbreviation: 'OR', createdBy: 1, updatedBy: 1 },
  { name: 'Pennsylvania', abbreviation: 'PA', createdBy: 1, updatedBy: 1 },
  { name: 'Rhode Island', abbreviation: 'RI', createdBy: 1, updatedBy: 1 },
  { name: 'South Carolina', abbreviation: 'SC', createdBy: 1, updatedBy: 1 },
  { name: 'South Dakota', abbreviation: 'SD', createdBy: 1, updatedBy: 1 },
  { name: 'Tennessee', abbreviation: 'TN', createdBy: 1, updatedBy: 1 },
  { name: 'Texas', abbreviation: 'TX', createdBy: 1, updatedBy: 1 },
  { name: 'Utah', abbreviation: 'UT', createdBy: 1, updatedBy: 1 },
  { name: 'Vermont', abbreviation: 'VT', createdBy: 1, updatedBy: 1 },
  { name: 'Virginia', abbreviation: 'VA', createdBy: 1, updatedBy: 1 },
  { name: 'Washington', abbreviation: 'WA', createdBy: 1, updatedBy: 1 },
  { name: 'West Virginia', abbreviation: 'WV', createdBy: 1, updatedBy: 1 },
  { name: 'Wisconsin', abbreviation: 'WI', createdBy: 1, updatedBy: 1 },
  { name: 'Wyoming', abbreviation: 'WY', createdBy: 1, updatedBy: 1 },
  { name: 'Puerto Rico', abbreviation: 'PR', createdBy: 1, updatedBy: 1 },
];

async function loadStateData() {
  try {
    logger.info('Seeding StateData...');

    await Promise.all(
      states.map(async (state) => {
        if (state.name && state.abbreviation) {
          await prisma.state.upsert({
            where: { name: state.name },
            update: {
              abbreviation: state.abbreviation,
            },
            create: {
              name: state.name,
              abbreviation: state.abbreviation,
              createdBy: state.createdBy,
              updatedBy: state.updatedBy,
            },
          });
        }
      }),
    );

    logger.info('State data seeded successfully.');
  } catch (error) {
    logger.error('Error in inserting data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

loadStateData();
