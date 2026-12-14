import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Logger } from '@nestjs/common';
import { AxiosError, AxiosResponse } from 'axios';
import { of, throwError } from 'rxjs';
import { RxNormService } from '@common/services/rxnorm/rxnorm.service';
import { ExternalServiceException } from '@common/exceptions/http/external-service.exception';
import { rxnormConfig } from '@config/rxnorm.config';
import {
  RxNormApproximateTermResponse,
  RxNormCandidate,
} from '@common/types/rxnorm/rxnorm.types';

const BASE_URL = 'https://rxnorm.test/REST';
const REQUEST_URL = `${BASE_URL}/approximateTerm.json`;
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const IBUPROFEN = { rxcui: '5640', name: 'Ibuprofen' };

const candidate = (rxcui: string, name?: string): RxNormCandidate => ({
  rxcui,
  rxaui: `aui-${rxcui}`,
  score: '10',
  rank: '1',
  name,
  source: 'RXNORM',
});

const withCandidates = (
  candidates: RxNormCandidate[],
): RxNormApproximateTermResponse => ({
  approximateGroup: { inputTerm: 'ibuprofen', candidate: candidates },
});

const captureError = async (
  promise: Promise<unknown>,
): Promise<ExternalServiceException> => {
  try {
    await promise;
  } catch (error) {
    return error as ExternalServiceException;
  }
  throw new Error('Expected the promise to reject');
};

describe('RxNormService', () => {
  let service: RxNormService;
  let httpService: { get: jest.Mock };
  let cache: { get: jest.Mock; set: jest.Mock };
  let loggerErrorSpy: jest.SpyInstance;
  let loggerWarnSpy: jest.SpyInstance;

  const respondWith = (data: RxNormApproximateTermResponse): void => {
    httpService.get.mockReturnValue(of({ data } as AxiosResponse));
  };

  const failWith = (error: Error): void => {
    httpService.get.mockReturnValue(throwError(() => error));
  };

  beforeEach(async () => {
    httpService = { get: jest.fn() };
    cache = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RxNormService,
        { provide: HttpService, useValue: httpService },
        { provide: rxnormConfig.KEY, useValue: { baseUrl: BASE_URL } },
        { provide: CACHE_MANAGER, useValue: cache },
      ],
    }).compile();

    service = module.get<RxNormService>(RxNormService);

    loggerErrorSpy = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    loggerWarnSpy = jest
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should map candidates to rxcui and name only', async () => {
    respondWith(
      withCandidates([
        candidate('5640', 'Ibuprofen'),
        candidate('161', 'Acetaminophen'),
      ]),
    );

    await expect(service.searchDrugs('ibuprofen')).resolves.toEqual([
      { rxcui: '5640', name: 'Ibuprofen' },
      { rxcui: '161', name: 'Acetaminophen' },
    ]);
  });

  it.each([
    [
      'duplicated rxcui',
      [candidate('5640', 'Ibuprofen'), candidate('5640', 'Ibuprofen 200 MG')],
    ],
    ['no name', [candidate('999'), candidate('5640', 'Ibuprofen')]],
  ])(
    'should drop candidates with %s',
    async (_label: string, candidates: RxNormCandidate[]) => {
      respondWith(withCandidates(candidates));

      await expect(service.searchDrugs('ibuprofen')).resolves.toEqual([
        { rxcui: '5640', name: 'Ibuprofen' },
      ]);
    },
  );

  it('should return at most five drugs', async () => {
    respondWith(
      withCandidates(
        ['1', '2', '3', '4', '5', '6', '7'].map((rxcui) =>
          candidate(rxcui, `Drug ${rxcui}`),
        ),
      ),
    );

    const drugs = await service.searchDrugs('drug');

    expect(drugs.map((drug) => drug.rxcui)).toEqual(['1', '2', '3', '4', '5']);
  });

  it.each([
    ['no approximate group', {}],
    ['no candidates', { approximateGroup: { inputTerm: null } }],
  ])(
    'should return an empty list when the response has %s',
    async (_label: string, data: RxNormApproximateTermResponse) => {
      respondWith(data);

      await expect(service.searchDrugs('unknown')).resolves.toEqual([]);
    },
  );

  it('should request RxNorm with the search term, the entry cap and a timeout', async () => {
    respondWith(withCandidates([]));

    await service.searchDrugs('Ibuprofen 200 mg');

    expect(httpService.get).toHaveBeenCalledWith(REQUEST_URL, {
      params: { term: 'Ibuprofen 200 mg', maxEntries: 20 },
      timeout: expect.any(Number) as number,
    });
  });

  describe.each([
    [
      'an HTTP error',
      new AxiosError(
        `Request failed with status code 500 for ${REQUEST_URL}`,
        AxiosError.ERR_BAD_RESPONSE,
        { url: REQUEST_URL } as AxiosError['config'],
      ),
    ],
    [
      'a timeout',
      new AxiosError(
        `timeout of 10000ms exceeded for ${REQUEST_URL}`,
        AxiosError.ECONNABORTED,
        { url: REQUEST_URL } as AxiosError['config'],
      ),
    ],
  ])('when RxNorm fails with %s', (_label: string, failure: AxiosError) => {
    beforeEach(() => {
      failWith(failure);
    });

    it('should throw a 502 ExternalServiceException without caching it', async () => {
      const error = await captureError(service.searchDrugs('ibuprofen'));

      expect(error).toBeInstanceOf(ExternalServiceException);
      expect(error.getStatus()).toBe(502);
      expect(cache.set).not.toHaveBeenCalled();
    });

    it('should log the original error without exposing it or the URL', async () => {
      const error = await captureError(service.searchDrugs('ibuprofen'));

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(failure.message),
      );

      const exposed = JSON.stringify({
        message: error.message,
        response: error.getResponse(),
        cause: String(error.cause),
      });

      expect(error.cause).not.toBe(failure);
      expect(exposed).not.toContain('rxnorm.test');
      expect(exposed).not.toContain(failure.message);
    });
  });

  describe('caching', () => {
    it.each([
      ['a list of drugs', [IBUPROFEN]],
      ['an empty list', []],
    ])(
      'should return %s from the cache without calling RxNorm',
      async (_label: string, cached: unknown[]) => {
        cache.get.mockResolvedValue(cached);

        await expect(service.searchDrugs('ibuprofen')).resolves.toEqual(cached);
        expect(httpService.get).not.toHaveBeenCalled();
      },
    );

    it.each([['Ibuprofen '], ['ibuprofen']])(
      'should store the RxNorm result for "%s" under the normalized key for six hours',
      async (term: string) => {
        respondWith(
          withCandidates([
            candidate('5640', 'Ibuprofen'),
            candidate('5640', 'Ibuprofen 200 MG'),
          ]),
        );

        await service.searchDrugs(term);

        expect(cache.get).toHaveBeenCalledWith('rxnorm:search:ibuprofen');
        expect(cache.set).toHaveBeenCalledWith(
          'rxnorm:search:ibuprofen',
          [IBUPROFEN],
          SIX_HOURS_MS,
        );
      },
    );

    it.each([
      ['read', 'get' as const],
      ['write', 'set' as const],
    ])(
      'should still return the RxNorm result when the cache %s fails',
      async (_label: string, method: 'get' | 'set') => {
        cache[method].mockRejectedValue(new Error('cache unavailable'));
        respondWith(withCandidates([candidate('5640', 'Ibuprofen')]));

        await expect(service.searchDrugs('ibuprofen')).resolves.toEqual([
          IBUPROFEN,
        ]);
        expect(loggerWarnSpy).toHaveBeenCalledWith(
          expect.not.stringContaining('ibuprofen'),
        );
      },
    );
  });
});
