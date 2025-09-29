import { client, Prisma, PrismaClient } from '@prisma/client';
import { inject, injectable } from 'inversify';
import TYPES from '../../dependencyManager/types';
import RepositoryError from '../../error/repositoryError';
import {
  CreateClientDataToDbDto,
  ClientListDataToDbDto,
  UpdateLogo,
  EditClientDataToDbDto,
  ParentClientListDataToDbDto,
  ClientIdDto,
  ClientShortListDataToDbDto,
  ClientDTO,
  GetClientNameReq,
  GetClientCountDto,
} from '../dto/client.dto';
import { getActiveStatusBasedOnStartDateAndEndDate } from '../../utils/utils';
import { COMMON } from '../../utils/common';
import { ClientSyncService } from '../../utils/clientSyncService';

@injectable()
class ClientRepository {
  private readonly prisma: PrismaClient;
  private readonly clientSyncService: ClientSyncService;
  constructor(@inject(TYPES.PrismaClient) prisma: PrismaClient, @inject(TYPES.ClientSyncService) clientSyncService: ClientSyncService,) {
    this.prisma = prisma;
    this.clientSyncService = clientSyncService;
  }

  async findClientById(clientId: number): Promise<ClientDTO | null> {
    return this.prisma.client.findUnique({ where: { id: clientId } });
  }

  async findClientByIdFullInfo(clientId: number) {
    return this.prisma.client.findUnique({
      where: { id: clientId },
      select: {
        id: true,
        name: true,
        description: true,
        onboardingStatus: true,
        clientEndPointURL: true,
        clientDatabaseName: true,
        clientMasterDatabaseName: true,
        logo: true,
        languageId: true,
        startDate: true,
        endDate: true,
        fieldDate: true,
        createdAt: true,
        updatedAt: true,
        createdByProfile: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        updatedByProfile: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        clientStatus: {
          select: {
            id: true,
            name: true,
          },
        },
        clientAddress: {
          select: {
            city: true,
            state: true,
            street1: true,
            zipCode: true,
            country: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        parentClient: {
          select: {
            id: true,
            name: true,
          },
        },
        clientTherapeuticArea: {
          select: {
            id: true,
            therapeuticAreaId: true,
            clientId: true,
            therapeuticArea: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async findClientWithAddress(clientId: number) {
    return this.prisma.client.findUnique({
      where: { id: clientId },
      include: { clientAddress: true },
    });
  }

  async findActiveClientsByIds(clientIds: number[]) {
    return this.prisma.client.findMany({
      where: {
        id: { in: clientIds },
        isActive: true,
        clientStatus: {
          name: COMMON.ACTIVE,
        },
      },
    });
  }

  async createClient(clientCreationData: CreateClientDataToDbDto) {
    try {
      const {
        therapeuticAreaId,
        clientAddress,
        ...data
      }: CreateClientDataToDbDto = clientCreationData;
      const newClient: client = await this.prisma.client.create({
        data: {
          ...data,
          isActive: getActiveStatusBasedOnStartDateAndEndDate(
            data.startDate,
            data.endDate,
          ),
          clientAddress: {
            create: clientAddress,
          },
          ...(therapeuticAreaId
            ? {
                clientTherapeuticArea: {
                  create: therapeuticAreaId.map((areaId) => ({
                    therapeuticAreaId: areaId,
                  })),
                },
              }
            : []),
        },
        include: {
          clientAddress: true,
          clientTherapeuticArea: true,
        },
      });

      return newClient;
    } catch (error) {
      throw new RepositoryError(
        `Repository Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async updateClient(clientId: number, updateData: UpdateLogo) {
    try {
      const updatedClient: client = await this.prisma.client.update({
        where: { id: clientId },
        data: updateData,
      });
      return updatedClient;
    } catch (error) {
      throw new RepositoryError(
        `Repository Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
  /* eslint-disable @typescript-eslint/no-shadow */

  async getClientList(clientListDataToDbDto: ClientListDataToDbDto, token?: string) {
    try {
      const { searchText, filter } = clientListDataToDbDto;

      const sortFieldMap: Record<string, string> = {
        name: 'c."name"',
        city: 'ca."city"',
        state: 'ca."state"',
        zipCode: 'ca."zipCode"',
        countryName: 'co."name"',
        id: 'c."id"',
      };
      const rawSortField = clientListDataToDbDto.sortBy?.field || 'name';
      const sortField = sortFieldMap[rawSortField] || 'c."name"';

      const sortOrder =
        clientListDataToDbDto.sortBy?.order?.toUpperCase() === 'DESC'
          ? 'DESC'
          : 'ASC';

      const startDate = new Date(clientListDataToDbDto.startDate).toISOString();
      const endDate = new Date(clientListDataToDbDto.endDate).toISOString();
      const offset = Number(clientListDataToDbDto.offset);
      const limit = Number(clientListDataToDbDto.limit);
      const search = searchText?.replace(/'/g, "''") || ''; // escape single quotes
      const statusFilter = filter?.status?.length
        ? `AND c."clientStatusId" IN (${filter.status.join(',')})`
        : '';

      const archivedFilter =
        filter?.isArchived !== undefined
          ? filter.isArchived
            ? `AND c."archivedAt" IS NOT NULL`
            : `AND c."archivedAt" IS NULL`
          : '';
      const onboardingStatusFilter = clientListDataToDbDto.onboardingStatus
      ? `AND c."onboardingStatus" = ${clientListDataToDbDto.onboardingStatus ? '1' : '0'}`
        : '';
      const isStateFilterValid =
        Array.isArray(filter?.state) && filter.state.some((s) => s?.trim());

     const stateFilter =
  Array.isArray(filter?.state) && filter.state.length > 0
    ? `AND LOWER(ca."state") IN (${filter.state
        .filter((s) => s?.trim())
        .map((state) => `'${state.toLowerCase()}'`)
        .join(', ')})`
    : '';

      const searchFilter = searchText
        ? `AND (
      c."name" LIKE '%${search}%'
      OR c."description" LIKE '%${search}%'
      OR ca."city" LIKE '%${search}%'
      OR ca."state" LIKE '%${search}%'
      OR ca."street1" LIKE '%${search}%'
      OR ca."zipCode" LIKE '%${search}%'
      OR co."name" LIKE '%${search}%'
    )`
        : '';

     const query = `
  SELECT 
    c."id",
    c."name",
    c."description",
    c."onboardingStatus",
    c."clientEndPointURL",
    c."clientDatabaseName",
    c."clientMasterDatabaseName",
    c."createdAt",
    c."updatedAt",
    c."startDate",
    c."endDate",
    c."fieldDate",
    c."logo",
    c."archivedAt",

    -- Created/Updated by
    cb."firstName" AS "createdByFirstName",
    cb."lastName" AS "createdByLastName",
    ub."firstName" AS "updatedByFirstName",
    ub."lastName" AS "updatedByLastName",

    -- Address
    ca."city",
    ca."state",
    ca."street1",
    ca."zipCode",

    -- Country
    co."id" AS "countryId",
    co."name" AS "countryName",
    co."code" AS "countryCode",

    -- Client Status
    cs."id" AS "statusId",
    cs."name" AS "statusName",

    -- Therapeutic Area
    cta."id" AS "ctaId",
    cta."clientId" AS "ctaClientId",
    cta."therapeuticAreaId" AS "ctaTherapeuticAreaId"

  FROM "client" c
  LEFT JOIN "clientAddress" ca ON ca."clientId" = c."id"
  LEFT JOIN "addressType" at ON ca."addressTypeId" = at."id" AND at."name" = 'default'
  LEFT JOIN "country" co ON co."id" = ca."countryId"
  LEFT JOIN "clientStatus" cs ON cs."id" = c."clientStatusId"
  LEFT JOIN "profile" cb ON cb."id" = c."createdBy"
  LEFT JOIN "profile" ub ON ub."id" = c."updatedBy"
  LEFT JOIN "clientTherapeuticArea" cta ON cta."clientId" = c."id"
WHERE 
   ((c."startDate" >= '${startDate}' AND c."startDate" <= '${endDate}') OR
   (c."endDate" >= '${startDate}' AND c."endDate" <= '${endDate}'))
    ${statusFilter}
    ${archivedFilter}
    ${stateFilter}
    ${searchFilter}
    ${onboardingStatusFilter}
    
  ORDER BY ${sortField} ${sortOrder}
  OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY;
`;


      const clients: any = await this.prisma.$queryRawUnsafe(query);

      const transformedClientsMap = new Map();

      for (const row of clients) {
        if (!transformedClientsMap.has(row.id)) {
          transformedClientsMap.set(row.id, {
            id: row.id,
            name: row.name,
            description: row.description,
            onboardingStatus: row.onboardingStatus,
            clientEndPointURL: row.clientEndPointURL,
            clientDatabaseName: row.clientDatabaseName,
            clientMasterDatabaseName: row.clientMasterDatabaseName,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            startDate: row.startDate,
            endDate: row.endDate,
            fieldDate: row.fieldDate,
            logo: row.logo,
            archivedAt: row.archivedAt,

            createdByProfile: {
              firstName: row.createdByFirstName || '',
              lastName: row.createdByLastName || '',
            },
            updatedByProfile: {
              firstName: row.updatedByFirstName || '',
              lastName: row.updatedByLastName || '',
            },

            clientStatus: {
              id: row.statusId ?? null,
              name: row.statusName ?? '',
            },

            clientAddress:
              row.city ||
              row.state ||
              row.street1 ||
              row.zipCode ||
              row.countryId
                ? {
                    city: row.city || '',
                    state: row.state || '',
                    street1: row.street1 || '',
                    zipCode: row.zipCode || '',
                    country: row.countryId
                      ? {
                          id: row.countryId,
                          name: row.countryName || '',
                          code: row.countryCode || '',
                        }
                      : null,
                  }
                : null,

            clientTherapeuticArea: [],
            _ctaSet: new Set(),
          });
        }

        const client = transformedClientsMap.get(row.id);

        if (row.ctaId && row.ctaTherapeuticAreaId) {
          const key = `${row.ctaId}_${row.ctaTherapeuticAreaId}`;
          if (!client._ctaSet.has(key)) {
            client._ctaSet.add(key);
            client.clientTherapeuticArea.push({
              id: row.ctaId,
              clientId: row.ctaClientId,
              therapeuticAreaId: row.ctaTherapeuticAreaId,
            });
          }
        }
      }

      const transformedClients = Array.from(transformedClientsMap.values()).map(
        ({ _ctaSet, ...client }) => client,
      );

      const countQuery = `
  SELECT COUNT(DISTINCT c."id") AS "totalCount"
  FROM "client" c
  LEFT JOIN "clientAddress" ca ON ca."clientId" = c."id"
  LEFT JOIN "addressType" at ON ca."addressTypeId" = at."id" AND at."name" = 'default'
  LEFT JOIN "country" co ON co."id" = ca."countryId"
  LEFT JOIN "clientStatus" cs ON cs."id" = c."clientStatusId"
  LEFT JOIN "profile" cb ON cb."id" = c."createdBy"
  LEFT JOIN "profile" ub ON ub."id" = c."updatedBy"
  LEFT JOIN "clientTherapeuticArea" cta ON cta."clientId" = c."id"

  WHERE 

  ((c."startDate" >= '${startDate}' AND c."startDate" <= '${endDate}') OR
  (c."endDate" >= '${startDate}' AND c."endDate" <= '${endDate}'))

    ${statusFilter}
    ${archivedFilter}
    ${searchFilter};
`;

      const result =
        await this.prisma.$queryRawUnsafe<{ totalCount: number }[]>(countQuery);
      const totalCount = result[0]?.totalCount ?? 0;


      // state maping with address-state
const stateList = await this.prisma.state.findMany({
  select: {
    name: true,
    abbreviation: true,
  },
});

const stateMap = new Map(
  stateList.map((state) => [state.name.toLowerCase(), state.abbreviation])
);

// Replace full state name with abbreviation in transformedClients
transformedClients.forEach((client) => {
  const originalState = client.clientAddress?.state;
  if (originalState) {
    const abbreviation = stateMap.get(originalState.toLowerCase());
    if (abbreviation) {
      client.clientAddress.state = abbreviation;
    }
  }
});
      const clientFilters = await Promise.all([
        this.prisma.client.findMany({
          distinct: ['name'],
          select: { name: true },
          where: { name: { not: '' } },
          orderBy: { name: 'asc' },
        }),
        this.prisma.clientStatus.findMany({
          select: { id: true, name: true },
          orderBy: { name: 'asc' },
        }),
      ]);
      const [clientNames, clientStatuses] = clientFilters;

      await Promise.all(
        transformedClients.map(async (client) => {
          try {
            const countData = await this.clientSyncService.syncToClient<GetClientCountDto>({
              clientId: client.id,
              authToken: token,
              getClientDataCountStatus: 'all',
              method: COMMON.GET
            });
      
            client.clientCounts = countData ?? {
              products: 0,
              topics: 0,
              engagementTypes: 0,
              speakers: 0,
              planners: 0,
            };
          } catch (err) {
            client.clientCounts = {
              products: 0,
              topics: 0,
              engagementTypes: 0,
              speakers: 0,
              planners: 0,
            };
          }
        })
      );

      return {
        clients: transformedClients,
        totalAmount: totalCount,
        filters: {
          clientNames: clientNames?.map((client) => client.name),
          clientStatuses,
          isArchived: filter?.isArchived ? filter.isArchived : false,
        },
      };
    } catch (error) {
      throw new RepositoryError(
        `Repository Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async getShortClientList(
    clientDropdownListDataToDbDto: ClientShortListDataToDbDto,
  ) {
    try {
      const { searchText, filter } = clientDropdownListDataToDbDto;
      const whereClause: Prisma.clientWhereInput = {
        clientStatus: { name: 'Active' },
      };
      if (searchText) {
        whereClause.OR = [{ name: { contains: searchText } }];
      }
      if (filter?.status?.length) {
        whereClause.clientStatus = { name: { in: filter.status } };
      }
      const clientList = await this.prisma.client.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
        },
      });
      return clientList;
    } catch (error) {
      throw new RepositoryError(
        `Repository Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async clientStatusList() {
    return this.prisma.clientStatus.findMany({
      select: {
        id: true,
        name: true,
      },
    });
  }

  async editClient(clientId: number, clientEditData: EditClientDataToDbDto) {
    const {
      clientAddress,
      therapeuticAreaId,
      updatedBy,
      ...client
    }: EditClientDataToDbDto = clientEditData;
    try {
      const editClient: client = await this.prisma.client.update({
        where: { id: clientId },
        data: {
          ...client,
          updatedBy,
          isActive: getActiveStatusBasedOnStartDateAndEndDate(
            client.startDate,
            client.endDate,
          ),
          clientAddress: clientAddress
            ? {
                updateMany: {
                  where: { clientId },
                  data: {
                    ...clientAddress[0],
                    updatedBy,
                  },
                },
              }
            : undefined,
          ...(therapeuticAreaId
            ? {
                clientTherapeuticArea: {
                  deleteMany: {
                    clientId,
                  },
                  create: therapeuticAreaId.map((areaId) => ({
                    therapeuticAreaId: areaId,
                  })),
                },
              }
            : []),
        },
        include: {
          clientAddress: true,
          clientTherapeuticArea: true,
        },
      });
      return editClient;
    } catch (error) {
      throw new RepositoryError(
        `Repository Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async getParentClientList(
    parentClientListDataToDbDto: ParentClientListDataToDbDto,
  ) {
    try {
      const { searchText }: { searchText?: string } =
        parentClientListDataToDbDto;
      const whereClause: Prisma.clientWhereInput = {
        parentClient: null,
        clientStatus: {
          name: 'Active',
        },
      };
      const sortCriteria: { field: string; order: Prisma.SortOrder } = {
        field: 'name',
        order: 'asc',
      };
      if (searchText) {
        whereClause.OR = [
          { name: { contains: searchText } },
          { description: { contains: searchText } },
        ];
      }

      const ParentClientList = await this.prisma.client.findMany({
        orderBy: [
          {
            [sortCriteria.field]: sortCriteria.order,
          },
        ],
        where: whereClause,
        skip: parentClientListDataToDbDto.offset,
        take: parentClientListDataToDbDto.limit,
        select: {
          id: true,
          name: true,
        },
      });
      return {
        parentClients: ParentClientList,
      };
    } catch (error) {
      throw new RepositoryError(
        `Repository Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async findClientsByNames(names: string | string[], parentClientId?: number) {
    try {
      const nameArray: string[] = Array.isArray(names) ? names : [names];
      const clientRecords: client[] = await this.prisma.client.findMany({
        where: {
          name: {
            in: nameArray,
          },
          parentClientId: parentClientId ?? null,
        },
      });
      return clientRecords;
    } catch (err: unknown) {
      const error = err as Error;
      throw new RepositoryError(
        `Repository Error: ${error.message || 'Unknown error'}`,
      );
    }
  }

  async findClientsByNameWithId(name: string, clinetId: number) {
    try {
      const clientRecords: client[] = await this.prisma.client.findMany({
        where: {
          id: { not: clinetId },
          name,
        },
      });
      return clientRecords;
    } catch (err: unknown) {
      const error = err as Error;
      throw new RepositoryError(
        `Repository Error: ${error.message || 'Unknown error'}`,
      );
    }
  }

  async getExistingClientIds(clientIds: number[]) {
    try {
      const existingClientids: ClientIdDto[] =
        await this.prisma.client.findMany({
          where: { id: { in: clientIds } },
          select: { id: true },
        });
      return existingClientids;
    } catch (err: unknown) {
      const error = err as Error;
      throw new RepositoryError(
        `Repository Error: ${error.message || 'Unknown error'}`,
      );
    }
  }

  async deleteClients(clientIds: number[]) {
    try {
      return await this.prisma.client.deleteMany({
        where: {
          id: {
            in: clientIds,
          },
        },
      });
    } catch (error) {
      throw new RepositoryError(
        `Repository Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async getClientName(data: GetClientNameReq) {
    return this.prisma.client.findMany({
      where: {
        id: {
          in: data.clientIds,
        },
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        clientStatus: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }
}
export default ClientRepository;
