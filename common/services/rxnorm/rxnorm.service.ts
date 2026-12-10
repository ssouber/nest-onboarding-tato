import { Inject, Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { rxnormConfig, RxNormConfigType } from '@config/rxnorm.config';
import { ExternalServiceException } from '@common/exceptions/http/external-service.exception';
import {
  RxNormApproximateTermResponse,
  RxNormDrug,
} from '@common/types/rxnorm/rxnorm.types';

const REQUEST_TIMEOUT_MS = 10000;
const MAX_ENTRIES = 20;
const MAX_RESULTS = 5;

@Injectable()
export class RxNormService {
  private readonly logger = new Logger(RxNormService.name);

  constructor(
    private readonly httpService: HttpService,
    @Inject(rxnormConfig.KEY)
    private readonly config: RxNormConfigType,
  ) {}

  async searchDrugs(name: string): Promise<RxNormDrug[]> {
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
