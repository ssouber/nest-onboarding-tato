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

const today = (): string => new Date().toISOString().slice(0, 10);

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
    where: jest.Mock;
    andWhere: jest.Mock;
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
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getExists: jest.fn().mockResolvedValue(false),
    };
    jest
      .spyOn(Medication, 'createQueryBuilder')
      .mockReturnValue(
        queryBuilder as unknown as SelectQueryBuilder<Medication>,
      );
  });

  afterEach(() => {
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
    ['ends today', today()],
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

  it('should only count medications that have not ended as duplicates', async () => {
    await action.execute(user, medicationDto());

    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      '(medication.ends_on IS NULL OR medication.ends_on >= CURRENT_DATE)',
    );
  });

  it('should allow the name again when the existing medication has ended', async () => {
    givenActiveMedicationWithSameName(false);

    await expect(action.execute(user, medicationDto())).resolves.toBe(
      mockMedication,
    );
  });

  it('should allow an already ended medication even when an active one has the same name', async () => {
    givenActiveMedicationWithSameName(true);

    await expect(
      action.execute(user, medicationDto('2000-01-01')),
    ).resolves.toBe(mockMedication);
  });

  it('should dispatch the reminder job with only the medication and user ids', async () => {
    await action.execute(user, medicationDto());

    expect(dispatchSpy).toHaveBeenCalledWith(medicationReminderJob, {
      medicationId: 10,
      userId: 1,
    });
  });
});
