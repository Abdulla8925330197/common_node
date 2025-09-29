import { PrismaClient } from '@prisma/client';
import { inject, injectable } from 'inversify';
import config from 'config';
import TYPES from '../../dependencyManager/types';
import {
  ArchiveDto,
  StatusDto,
  CommonListStatusResponseDto,
  FluentLanguagesDto,
  AddressTypeDto,
  StateDto,
  CityDto,
  CountryDto,
  CommunicationPreferencesDto,
  PhoneType,
  VendorTypeDto,
  ContactTypeDto,
  CommonListvendorStatusResponseDto,
  statusRequestDto,
  ZipResult,
  ZipServiceZipResult,
} from '../dto/common.dto';
import { repositoryError, getStatus } from '../../utils/utils';
import { NotFoundError } from '../../error/notFoundError';
import logger from '../../libs/logger';
import axios, { AxiosResponse } from 'axios';

@injectable()
class CommonRepository {
  private readonly prisma: PrismaClient;

  constructor(@inject(TYPES.PrismaClient) prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async getArchiveFilterlistData(): Promise<ArchiveDto[]> {
    try {
      const archiveFilterList: ArchiveDto[] =
        await this.prisma.archiveFilter.findMany({
          select: {
            id: true,
            name: true,
          },
        });
      return archiveFilterList;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getstatusIdByDate(
    startDate: Date | string,
    endDate: Date | string,
  ): Promise<number[]> {
    try {
      const statusIds: number[] = (
        await this.prisma.status.findMany({
          where: {
            statusName: getStatus(startDate, endDate),
            deleteStatus: false
          },
          select: {
            id: true,
          },
        })
      ).map((status) => status.id);

      return statusIds;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getStatusId(status: string): Promise<number> {
    try {
      const statusIds: StatusDto[] = await this.prisma.status.findMany({
        where: { statusName: status, deleteStatus: false },
      });
      return statusIds.length === 1 ? statusIds[0].id : 0;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async listStatus(data : statusRequestDto): Promise<CommonListStatusResponseDto> {
    try {
      const { type } = data
      const statusList: CommonListStatusResponseDto =
        await this.prisma.status.findMany({
          select: { id: true, statusName: true },
          orderBy: {
            id: 'asc',
          },
          where: {
            deleteStatus: false
          }
        });
      let status : CommonListStatusResponseDto = type === "withOutDraft" ? statusList.filter(status => status.statusName !== 'Draft')  : statusList;  
      return status;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getFluentLanguageListData(): Promise<ArchiveDto[]> {
    try {
      const fluentLanguageList: FluentLanguagesDto[] =
        await this.prisma.fluentLanguages.findMany({
          select: {
            id: true,
            name: true,
          },
        });
      return fluentLanguageList;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getAddressTypes(): Promise<AddressTypeDto[]> {
    try {
      const addressTypeList: AddressTypeDto[] =
        await this.prisma.addressType.findMany({
          select: {
            id: true,
            name: true,
          },
        });
      return addressTypeList;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async listProfileStatus(): Promise<CommonListStatusResponseDto> {
    try {
      const profileStatusList: CommonListStatusResponseDto =
        await this.prisma.profileStatus.findMany({
          select: { id: true, statusName: true },
          where: {
            deleteStatus: false
          }
        });

      return profileStatusList;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getStates(): Promise<StateDto[]> {
    try {
      const status: StateDto[] = await this.prisma.state.findMany({
        select: {
          id: true,
          name: true,
          abbreviation: true
        },
        orderBy: {name: 'asc'}
      });
      return status;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getInternationalPrefix(): Promise<
    CommunicationPreferencesDto | undefined
  > {
    try {
      const listInternationalPrefix: CommunicationPreferencesDto =
        await this.prisma.internationalPrefix.findMany();
      return listInternationalPrefix;
    } catch (error) {
      repositoryError(error);
    }
  }

  async getPhoneType(): Promise<PhoneType | undefined> {
    try {
      const listPhoneType: PhoneType = await this.prisma.phoneType.findMany();
      return listPhoneType;
    } catch (error) {
      repositoryError(error);
    }
  }

  async getCity(): Promise<CityDto[]> {
    try {
      const cityDatas: CityDto[] = await this.prisma.city.findMany({
        select: {
          id: true,
          name: true,
        },
        orderBy: {name: 'asc' }
      });
      return cityDatas;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getCountry(): Promise<CountryDto[]> {
    try {
      const countryDatas: CountryDto[] = await this.prisma.country.findMany({
        select: {
          id: true,
          name: true,
        },
      });
      return countryDatas;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getVendorType(): Promise<VendorTypeDto[]> {
    try {
      const vendorTypeDatas: VendorTypeDto[] =
        await this.prisma.vendorType.findMany({
          select: {
            id: true,
            name: true,
          },
        });
      return vendorTypeDatas;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async getContactType(): Promise<ContactTypeDto[]> {
    try {
      const contactTypeDatas: ContactTypeDto[] =
        await this.prisma.contactType.findMany({
          select: {
            id: true,
            name: true,
          },
        });
      return contactTypeDatas;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }

  async listVendorStatus(): Promise<CommonListvendorStatusResponseDto> {
    try {
      const vendorStatusList: CommonListvendorStatusResponseDto =
        await this.prisma.vendorStatus.findMany({
          select: { id: true, name: true },
        });

      return vendorStatusList;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }
  async fetchCityStateByZip(zipCode?: string): Promise<ZipResult> {
    {
      try {
        if (!zipCode) return { city: null, state: null };
        
        const GOOGLE_API_KEY = config.get<string>("apiKey.googleApiKey");
        const requestUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${zipCode}&key=${GOOGLE_API_KEY}`;
        const response: AxiosResponse = await axios({
          method: "GET",
          url: requestUrl,
          timeout: 10000,
        });

        const result = response.data;

        let city = "";
        let state = "";

        if (result?.results?.length > 0) {
          const addressComponents = result.results[0].address_components;

          for (const item of addressComponents) {
            const types: string[] = item.types;
            if (types.includes("locality")) {
              city = item.long_name;
            }
            if (types.includes("administrative_area_level_1")) {
              state = item.short_name;
            }
          }

          // Fallback to EMS API if city/state is incomplete or suspicious
          if (!city || !state || state.length > 2) {
            const fallback =
              await this.fetchZipDetailsUsingZipCodesService(zipCode);
            if (fallback?.City && fallback?.State) {
              return { city: fallback.City, state: fallback.State };
            }
            throw new NotFoundError(
              `City or state not found for zip code: ${zipCode}`
            );
          }

          return { city, state };
        } else {
          // No results from Google API — fallback to EMS
          const fallback =
            await this.fetchZipDetailsUsingZipCodesService(zipCode);
          if (fallback?.City && fallback?.State) {
            return { city: fallback.City, state: fallback.State };
          }
          throw new NotFoundError(
            `City or state not found for zip code: ${zipCode}`
          );
        }
      } catch (error: any) {
        logger.error(`Error fetching city/state by zip code: ${error.message}`);
        throw error instanceof Error ? error : new Error(String(error));
      }
    }
  }
  private async fetchZipDetailsUsingZipCodesService(
    zipCode: string
  ): Promise<ZipServiceZipResult | null> {
    try {
      const zipCodeApiKey = config.get<string>("apiKey.zipCodesKey");
      const url = `https://api.zip-codes.com/ZipCodesAPI.svc/1.0/QuickGetZipCodeDetails/${zipCode}?key=${zipCodeApiKey}`;

      const response: AxiosResponse<ZipServiceZipResult> = await axios({
        method: "GET",
        url,
        timeout: 10000,
      });
      return response.data;
    } catch (error: any) {
      logger.error(
        `Error fetching zip details from ZipCodes API: ${error.message}`
      );
      if (error.response && error.response.status === 404) {
        throw new NotFoundError(`Zip code ${zipCode} not found`);
      }
      throw error instanceof Error ? error : new Error(String(error));
    }
  }
  async getCityAndStateId(data: ZipResult): Promise<{ cityId: number | null; stateId: number | null }> {
    try {
      const { city, state } = data;
      if(!city || !state) {
        return { cityId: null, stateId: null };
      }
      let [cityData, stateData] = await Promise.all([
        this.prisma.city.findFirst({
          where: { name: city },
          select: { id: true },
        }),
        this.prisma.state.findFirst({
          where: { abbreviation: state },
          select: { id: true },
        }),
      ]);

      if (!cityData) {
        cityData = await this.prisma.city.create({
          data: {
            name: city,
            createdBy: 1,
            updatedBy: 1,
          }
        })
      }

      if (!stateData) {
        stateData = await this.prisma.state.create({
          data: {
            name: state,
            abbreviation: state,
            createdBy: 1,
            updatedBy: 1,
          }
        });
      }

      return { cityId: cityData.id, stateId: stateData.id };
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  }
}

export default CommonRepository;
