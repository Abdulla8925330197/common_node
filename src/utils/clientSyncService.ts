import { injectable, inject } from 'inversify';
import HttpIntegrationConnector from '../libs/httpIntegrationConnector';
import { CreateFunctionalArea } from '../functionalArea/dto/functionalArea.dto';
import TYPES from '../dependencyManager/types';
import { COMMON } from './common';
import { ProfileSyncData } from 'src/profile/dto/profile.dto';
import logger from '../libs/logger';
import { PrismaClient } from '@prisma/client';

interface SyncToClientParams {
  clientId: number;
  functionalAreaData?: CreateFunctionalArea;
  profileData?: ProfileSyncData;
  authToken?: string;
  method: string;
  functionalAreaIds?: number[]
  getClientDataCountStatus?: 'active' | 'inactive' | 'all';
}

@injectable()
export class ClientSyncService {
  private readonly prisma: PrismaClient;
  constructor(
    @inject(TYPES.PrismaClient) prisma: PrismaClient,
    @inject(TYPES.HttpIntegrationConnector) private httpIntegrationConnector: HttpIntegrationConnector
  ) {
    this.prisma = prisma;
   }

  async syncToClient<T>({ clientId, functionalAreaData, profileData, authToken, method, functionalAreaIds, getClientDataCountStatus}: SyncToClientParams): Promise<T | undefined> {
    try {
      const client = await this.prisma.client.findUnique({
        where: { id: clientId },
        select: {
          clientEndPointURL: true,
        }
      });
      const clientEndPointURL = client?.clientEndPointURL;
      if (!clientEndPointURL) {
        throw new Error(`Client endpoint URL not found for clientId: ${clientId}`);
      }
      // // Add support for functionalAreaData sync
      if (functionalAreaData && method === COMMON.CREATE) {
        await this.httpIntegrationConnector.post(
          clientEndPointURL,
          '/functional-areas',
          functionalAreaData,
          authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : undefined
        );
      }
      
      // Add support for profileData sync
      if (profileData && method === COMMON.CREATE) {
        await this.httpIntegrationConnector.post(
          clientEndPointURL,
          '/profiles',
          profileData,
          authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : undefined
        );
      }

      // Delete support for profileData sync
      if (functionalAreaIds && functionalAreaIds.length > 0 && method === COMMON.DELETE) {
        await this.httpIntegrationConnector.delete(
          clientEndPointURL,
          `/functional-areas?masterIds=${functionalAreaIds.join(',')}`,
          {
            headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined
          }
        );
      }

      // Add support for getCountsClientId
      if (getClientDataCountStatus) {
        const res = await this.httpIntegrationConnector.get<T>(
          clientEndPointURL,
          `/common/client-data-count?status=${getClientDataCountStatus}`,
          {
            headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined
          }
        );
        return res.data 
      }
    } catch (error) {
      logger.error('Request failed while creating the records in client level', { error });
      console.log('Request failed,', error);
      throw new Error(`Request failed while creating the records in client level`);
    }
  }
} 