import { Test, TestingModule } from '@nestjs/testing';
import { SelectQueryBuilder } from 'typeorm';
import { CreateMedicationAction } from '@common/domains/medications/actions/create-medication.action';
import { CreateMedicationDto } from '@common/domains/medications/dto/request/create-medication.dto';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { User } from '@common/domains/users/domain/user.entity';
import { InvalidActionException } from '@common/exceptions/http/invalid-action.exception';
import { MedicationReminderJob } from '@common/jobs/medication-reminder.job';
import { JobDispatcher } from '@/apps/queue-worker/queue/dispatcher/job-dispatcher.service';

jest.mock('@common/domains/medications/domain/medication.entity');

const TODAY = '2026-06-15';
const YESTERDAY = '2026-06-14';

type LookupCondition = [string, Record<string, unknown>?];

const medicationDto = (ends_on: string | null = null): CreateMedicationDto =>
  new CreateMedicationDto({
    name: 'Ibuprofen',
    rxcui: '5640',
    dosage: '400 mg',
    frequency_hours: 8,
    starts_on: '2026-01-01',
    ends_on,
  });

describe('CreateMedicationAction', () => {
  let action: CreateMedicationAction;
  let dispatchSpy: jest.Mock;
  let saveSpy: jest.SpyInstance;
  let medicationReminderJob: MedicationReminderJob;
  let mockMedication: jest.Mocked<Medication>;
  let queryBuilder: {
    where: jest.Mock<unknown, LookupCondition>;
    andWhere: jest.Mock<unknown, LookupCondition>;
    getExists: jest.Mock;
  };
  const user = Object.assign(new User(), {
    id: 1,
    email: 'patient@example.com',
  });

  const givenActiveMedicationWithSameName = (exists: boolean): void => {
    queryBuilder.getExists.mockResolvedValue(exists);
  };

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(new Date(`${TODAY}T23:59:00Z`));
    dispatchSpy = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateMedicationAction,
        { provide: JobDispatcher, useValue: { dispatch: dispatchSpy } },
        { provide: MedicationReminderJob, useValue: {} },
      ],
    }).compile();

    action = module.get<CreateMedicationAction>(CreateMedicationAction);
    medicationReminderJob = module.get(MedicationReminderJob);

    mockMedication = new Medication() as jest.Mocked<Medication>;
    (Medication as unknown as jest.Mock).mockImplementation(
      () => mockMedication,
    );
    saveSpy = jest.spyOn(mockMedication, 'save').mockImplementation(() => {
      mockMedication.id = 10;
      return Promise.resolve(mockMedication);
    });

    queryBuilder = {
      where: jest.fn<unknown, LookupCondition>().mockReturnThis(),
      andWhere: jest.fn<unknown, LookupCondition>().mockReturnThis(),
      getExists: jest.fn().mockResolvedValue(false),
    };
    jest
      .spyOn(Medication, 'createQueryBuilder')
      .mockReturnValue(
        queryBuilder as unknown as SelectQueryBuilder<Medication>,
      );
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(action).toBeDefined();
  });

  it('should save the medication for the user', async () => {
    const result = await action.execute(user, medicationDto());

    expect(saveSpy).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      id: 10,
      user_id: 1,
      name: 'Ibuprofen',
      rxcui: '5640',
      dosage: '400 mg',
      frequency_hours: 8,
      starts_on: '2026-01-01',
      ends_on: null,
    });
  });

  it.each([
    ['has no end date', null],
    ['ends today', TODAY],
    ['ends in the future', '2999-12-31'],
  ])(
    'should reject a new medication that %s when an active one has the same name',
    async (_label: string, endsOn: string | null) => {
      givenActiveMedicationWithSameName(true);

      await expect(action.execute(user, medicationDto(endsOn))).rejects.toThrow(
        InvalidActionException,
      );
      expect(saveSpy).not.toHaveBeenCalled();
    },
  );

  it("should look for duplicates among the user's not ended medications with the same name", async () => {
    await action.execute(user, medicationDto());

    const lookupCalls = [
      ...queryBuilder.where.mock.calls,
      ...queryBuilder.andWhere.mock.calls,
    ];
    const conditions = lookupCalls.map(([condition]) => condition);
    const parameters = Object.assign(
      {},
      ...lookupCalls.map(([, params]) => params),
    ) as Record<string, unknown>;

    expect(parameters).toEqual({ userId: 1, name: 'Ibuprofen' });
    expect(conditions).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/LOWER\(.*name.*\)/),
        expect.stringContaining('ends_on'),
      ]),
    );
  });

  it('should allow an already ended medication even when an active one has the same name', async () => {
    givenActiveMedicationWithSameName(true);

    await expect(action.execute(user, medicationDto(YESTERDAY))).resolves.toBe(
      mockMedication,
    );
  });

  it('should dispatch the reminder job with only the medication and user ids', async () => {
    await action.execute(user, medicationDto());

    expect(dispatchSpy).toHaveBeenCalledWith(medicationReminderJob, {
      medicationId: 10,
      userId: 1,
    });
  });
});
