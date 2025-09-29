import { injectable, inject } from 'inversify';
import axios, { AxiosError } from 'axios';
import { PrismaClient } from '@prisma/client';
import TYPES from '../../../dependencyManager/types';
import logger from '../../../libs/logger';

interface RoleAlignmentSyncData {
  roleId: number;
  roleName: string;
  roleDescription: string;
  roleType: string;
  roleState: string;
  roleStartDate: Date | null;
  roleEndDate: Date | null;
  roleFunctionalAreaId: number | null;
  roleCategoryId: number | null;
  roleRetentionPolicy: string | null;
  permissions: Array<{
    id: number;
    name: string;
    description: string;
    type: string;
    state: string;
    startDateTime: Date | null;
    endDateTime: Date | null;
    features: Array<{
      id: number;
      name: string;
      urn: string;
      actions: Array<{
        id: number;
        name: string;
        urn: string;
      }>;
    }>;
  }>;
  alignments: Array<{
    id: number;
    clientId: number;
    clientEndpointUrl: string;
  }>;
}

@injectable()
export class RoleAlignmentSyncService {
  private readonly MAX_RETRIES = 3;
  private readonly INITIAL_RETRY_DELAY = 1000; // 1 second
  private readonly BACKOFF_MULTIPLIER = 2;
  private readonly REQUEST_TIMEOUT = 30000; // 30 seconds

  constructor(
    @inject(TYPES.PrismaClient) private prisma: PrismaClient
  ) {}

  /**
   * Asynchronously sync role to client systems
   * This method returns immediately and processes in the background
   */
  async syncRoleToClients(data: RoleAlignmentSyncData): Promise<void> {
    logger.info(`[ROLE_SYNC] Initiating role sync for roleId: ${data.roleId}, roleName: "${data.roleName}"`, {
      roleId: data.roleId,
      roleName: data.roleName,
      roleType: data.roleType,
      roleState: data.roleState,
      totalAlignments: data.alignments.length,
      totalPermissions: data.permissions.length,
      alignmentClients: data.alignments.map(a => ({ clientId: a.clientId, alignmentId: a.id }))
    });

    // Process each alignment asynchronously without waiting
    setImmediate(() => {
      data.alignments.forEach(alignment => {
        logger.info(`[ROLE_SYNC] Starting async processing for alignment ${alignment.id} to client ${alignment.clientId}`);
        this.processAlignment(data, alignment).catch(error => {
          logger.error(`[ROLE_SYNC] Failed to process alignment ${alignment.id}:`, {
            error: error.message,
            stack: error.stack,
            roleId: data.roleId,
            clientId: alignment.clientId,
            alignmentId: alignment.id
          });
        });
      });
    });
  }

  /**
   * Process a single alignment with retry logic
   */
  private async processAlignment(
    roleData: RoleAlignmentSyncData,
    alignment: { id: number; clientId: number; clientEndpointUrl: string }
  ): Promise<void> {
    let retryCount = 0;
    let lastError: Error | null = null;
    const startTime = Date.now();

    logger.info(`[ROLE_SYNC] Processing alignment ${alignment.id} for role ${roleData.roleId} to client ${alignment.clientId}`, {
      alignmentId: alignment.id,
      roleId: roleData.roleId,
      clientId: alignment.clientId,
      clientEndpointUrl: alignment.clientEndpointUrl
    });

    // Update status to SYNCING
    await this.updateAlignmentStatus(alignment.id, 'SYNCING');
    logger.info(`[ROLE_SYNC] Updated alignment ${alignment.id} status to SYNCING`);

    while (retryCount < this.MAX_RETRIES) {
      try {
        const attemptStartTime = Date.now();
        await this.syncToClient(roleData, alignment);
        const attemptDuration = Date.now() - attemptStartTime;
        
        // Success - update status to ACTIVE
        await this.updateAlignmentStatus(alignment.id, 'ACTIVE');
        
        logger.info(`[ROLE_SYNC] Successfully synced role ${roleData.roleId} to client ${alignment.clientId}`, {
          alignmentId: alignment.id,
          roleId: roleData.roleId,
          roleName: roleData.roleName,
          clientId: alignment.clientId,
          attemptNumber: retryCount + 1,
          attemptDuration: `${attemptDuration}ms`,
          totalDuration: `${Date.now() - startTime}ms`
        });
        return;
      } catch (error) {
        lastError = error as Error;
        retryCount++;
        
        logger.error(`[ROLE_SYNC] Sync attempt ${retryCount} failed for role ${roleData.roleId} to client ${alignment.clientId}`, {
          alignmentId: alignment.id,
          roleId: roleData.roleId,
          clientId: alignment.clientId,
          attemptNumber: retryCount,
          error: lastError.message,
          errorType: lastError.name,
          clientEndpointUrl: alignment.clientEndpointUrl
        });
        
        if (retryCount < this.MAX_RETRIES) {
          const delay = this.INITIAL_RETRY_DELAY * Math.pow(this.BACKOFF_MULTIPLIER, retryCount - 1);
          logger.warn(
            `[ROLE_SYNC] Scheduling retry ${retryCount}/${this.MAX_RETRIES} for role ${roleData.roleId} to client ${alignment.clientId} after ${delay}ms delay`
          );
          await this.sleep(delay);
        }
      }
    }

    // All retries failed - update status based on error type
    const status = this.determineFailureStatus(lastError);
    await this.updateAlignmentStatus(alignment.id, status);
    
    logger.error(`[ROLE_SYNC] Failed to sync role ${roleData.roleId} to client ${alignment.clientId} after all retries`, {
      alignmentId: alignment.id,
      roleId: roleData.roleId,
      roleName: roleData.roleName,
      clientId: alignment.clientId,
      finalStatus: status,
      totalAttempts: this.MAX_RETRIES,
      totalDuration: `${Date.now() - startTime}ms`,
      error: lastError?.message || 'Unknown error',
      errorType: lastError?.name || 'Unknown',
      errorStack: lastError?.stack
    });
  }

  /**
   * Sync role to a specific client
   */
  private async syncToClient(
    roleData: RoleAlignmentSyncData,
    alignment: { clientEndpointUrl: string; clientId: number }
  ): Promise<void> {
    const url = `${alignment.clientEndpointUrl}/access/roles/sync`;
    const requestStartTime = Date.now();
    
    logger.info(`[ROLE_SYNC] Preparing to sync role ${roleData.roleId} to ${url}`, {
      roleId: roleData.roleId,
      clientId: alignment.clientId,
      url: url,
      permissionCount: roleData.permissions.length,
      totalFeatures: roleData.permissions.reduce((acc, p) => acc + p.features.length, 0),
      totalActions: roleData.permissions.reduce((acc, p) => 
        acc + p.features.reduce((fAcc, f) => fAcc + f.actions.length, 0), 0
      )
    });
    
    const payload = {
      externalRoleId: roleData.roleId,
      name: roleData.roleName,
      description: roleData.roleDescription,
      type: roleData.roleType,
      state: roleData.roleState,
      startDate: roleData.roleStartDate,
      endDate: roleData.roleEndDate,
      functionalAreaId: roleData.roleFunctionalAreaId,
      categoryId: roleData.roleCategoryId,
      retentionPolicy: roleData.roleRetentionPolicy,
      permissions: roleData.permissions.map(permission => ({
        externalPermissionId: permission.id,
        name: permission.name,
        description: permission.description,
        type: permission.type,
        state: permission.state,
        startDateTime: permission.startDateTime,
        endDateTime: permission.endDateTime,
        features: permission.features.map(feature => ({
          externalFeatureId: feature.id,
          name: feature.name,
          urn: feature.urn,
          actions: feature.actions.map(action => ({
            externalActionId: action.id,
            name: action.name,
            urn: action.urn
          }))
        }))
      }))
    };

    logger.debug(`[ROLE_SYNC] Sending sync payload to ${url}`, {
      roleId: roleData.roleId,
      clientId: alignment.clientId,
      payloadSize: JSON.stringify(payload).length,
      payload: JSON.stringify(payload, null, 2)
    });

    try {
      const response = await axios.post(url, payload, {
        timeout: this.REQUEST_TIMEOUT,
        headers: {
          'Content-Type': 'application/json',
          'X-Source': 'RoleManagementSystem'
        }
      });

      const requestDuration = Date.now() - requestStartTime;

      logger.info(`[ROLE_SYNC] Successfully sent role sync request to client ${alignment.clientId}`, {
        roleId: roleData.roleId,
        clientId: alignment.clientId,
        url: url,
        responseStatus: response.status,
        responseStatusText: response.statusText,
        requestDuration: `${requestDuration}ms`,
        responseHeaders: response.headers,
        responseData: response.data
      });

      if (response.status !== 200 && response.status !== 201) {
        throw new Error(`Client returned status ${response.status}`);
      }
    } catch (error) {
      const requestDuration = Date.now() - requestStartTime;
      
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        
        logger.error(`[ROLE_SYNC] HTTP request failed for role ${roleData.roleId} to client ${alignment.clientId}`, {
          roleId: roleData.roleId,
          clientId: alignment.clientId,
          url: url,
          errorCode: axiosError.code,
          errorMessage: axiosError.message,
          responseStatus: axiosError.response?.status,
          responseData: axiosError.response?.data,
          requestDuration: `${requestDuration}ms`
        });
        
        if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT') {
          throw new Error('Request timeout');
        } else if (axiosError.code === 'ENOTFOUND' || axiosError.code === 'ECONNREFUSED') {
          throw new Error('Unable to reach client');
        }
      }
      throw error;
    }
  }

  /**
   * Update alignment status in database
   */
  private async updateAlignmentStatus(
    alignmentId: number,
    status: 'ACTIVE' | 'SYNCING' | 'UNABLE_TO_REACH' | 'TIMEOUT' | 'FAILED'
  ): Promise<void> {
    try {
      const updateData: any = { 
        status,
        ...(status === 'ACTIVE' && { startDateTime: new Date() })
      };
      
      await this.prisma.accessRoleAlignment.update({
        where: { id: alignmentId },
        data: updateData
      });
      
      logger.info(`[ROLE_SYNC] Updated alignment ${alignmentId} status to ${status}`, {
        alignmentId: alignmentId,
        newStatus: status,
        timestamp: new Date().toISOString(),
        updateData: updateData
      });
    } catch (error) {
      logger.error(`[ROLE_SYNC] Failed to update alignment ${alignmentId} status to ${status}`, {
        alignmentId: alignmentId,
        targetStatus: status,
        error: (error as Error).message,
        errorStack: (error as Error).stack
      });
    }
  }

  /**
   * Determine failure status based on error type
   */
  private determineFailureStatus(error: Error | null): 'UNABLE_TO_REACH' | 'TIMEOUT' | 'FAILED' {
    if (!error) {
      logger.debug('[ROLE_SYNC] No error provided to determineFailureStatus, returning FAILED');
      return 'FAILED';
    }
    
    const message = error.message.toLowerCase();
    let status: 'UNABLE_TO_REACH' | 'TIMEOUT' | 'FAILED';
    
    if (message.includes('unable to reach') || message.includes('econnrefused') || message.includes('enotfound')) {
      status = 'UNABLE_TO_REACH';
    } else if (message.includes('timeout')) {
      status = 'TIMEOUT';
    } else {
      status = 'FAILED';
    }
    
    logger.debug(`[ROLE_SYNC] Determined failure status: ${status}`, {
      errorMessage: error.message,
      errorType: error.name,
      determinedStatus: status
    });
    
    return status;
  }

  /**
   * Sleep helper for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}