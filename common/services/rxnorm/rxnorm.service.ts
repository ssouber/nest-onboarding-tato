import { Inject, Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import { rxnormConfig, RxNormConfigType } from '@config/rxnorm.config';
import { ExternalServiceException } from '@common/exceptions/http/external-service.exception';
import {
  RxNormApproximateTermResponse,
  RxNormDrug,
} from '@common/types/rxnorm/rxnorm.types';

const REQUEST_TIMEOUT_MS = 10000;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_KEY_PREFIX = 'rxnorm:search:';
const MAX_ENTRIES = 20;
const MAX_RESULTS = 5;

@Injectable()
export class RxNormService {
  private readonly logger = new Logger(RxNormService.name);

  constructor(
    private readonly httpService: HttpService,
    @Inject(rxnormConfig.KEY)
    private readonly config: RxNormConfigType,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async searchDrugs(name: string): Promise<RxNormDrug[]> {
    const cacheKey = `${CACHE_KEY_PREFIX}${name.trim().toLowerCase()}`;
    const cached = await this.readCache(cacheKey);

    if (cached) {
      return cached;
    }

    const drugs = await this.fetchDrugs(name);

    await this.writeCache(cacheKey, drugs);

    return drugs;
  }

  private async fetchDrugs(name: string): Promise<RxNormDrug[]> {
    const response = await this.fetchApproximateTerm(name);
    const candidates = response.approximateGroup?.candidate ?? [];
    const drugs = new Map<string, RxNormDrug>();

    for (const candidate of candidates) {
      if (drugs.size === MAX_RESULTS) {
        break;
      }

      if (!candidate.name || drugs.has(candidate.rxcui)) {
        continue;
      }

      drugs.set(candidate.rxcui, {
        rxcui: candidate.rxcui,
        name: candidate.name,
      });
    }

    return [...drugs.values()];
  }

  private async readCache(key: string): Promise<RxNormDrug[] | null> {
    try {
      return await this.cache.get<RxNormDrug[]>(key);
    } catch {
      this.logger.warn('RxNorm cache read failed');

      return null;
    }
  }

  private async writeCache(key: string, drugs: RxNormDrug[]): Promise<void> {
    try {
      await this.cache.set(key, drugs, CACHE_TTL_MS);
    } catch {
      this.logger.warn('RxNorm cache write failed');
    }
  }

  private async fetchApproximateTerm(
    term: string,
  ): Promise<RxNormApproximateTermResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<RxNormApproximateTermResponse>(
          `${this.config.baseUrl}/approximateTerm.json`,
          {
            params: { term, maxEntries: MAX_ENTRIES },
            timeout: REQUEST_TIMEOUT_MS,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `RxNorm request failed: ${error instanceof Error ? error.message : String(error)}`,
      );

      throw new ExternalServiceException();
    }
  }
}
