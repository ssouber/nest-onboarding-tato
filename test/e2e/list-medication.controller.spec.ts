import { Test, TestingModule } from '@nestjs/testing';
import { instanceToPlain } from 'class-transformer';
import { ListMedicationController } from '@api/modules/medications/controllers/list-medication.controller';
import { ListMedicationRequest } from '@api/modules/medications/requests/list-medication.request';
import { ListMedicationAction } from '@common/domains/medications/actions/list-medication.action';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { MedicationResponseDto } from '@common/domains/medications/dto/response/medication-response.dto';
import { User } from '@common/domains/users/domain/user.entity';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

const medication = (id: number, name: string): Medication =>
  Object.assign(new Medication(), {
    id,
    user_id: 1,
    name,
    rxcui: null,
    dosage: '400 mg',
    frequency_hours: 8,
    starts_on: '2026-01-01',
    ends_on: null,
    created_at: new Date('2026-01-01T00:00:00Z'),
    updated_at: new Date('2026-01-01T00:00:00Z'),
    deleted_at: null,
  });

describe('ListMedicationController', () => {
  let controller: ListMedicationController;
  let listMedicationAction: jest.Mocked<ListMedicationAction>;
  let executeSpy: jest.SpyInstance;
  let req: AuthenticatedRequest;
  const meta = { lastPage: 1, perPage: 10, total: 2 };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ListMedicationController],
      providers: [
        {
          provide: ListMedicationAction,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ListMedicationController>(ListMedicationController);
    listMedicationAction = module.get(ListMedicationAction);

    req = {
      user: Object.assign(new User(), {
        id: 1,
        email: 'patient@example.com',
      }),
    } as AuthenticatedRequest;

    executeSpy = jest.spyOn(listMedicationAction, 'execute').mockResolvedValue({
      data: [medication(1, 'Ibuprofen'), medication(2, 'Acetaminophen')],
      meta,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return the medications as MedicationResponseDto exposing only the public fields', async () => {
    const result = await controller.handle(req, new ListMedicationRequest());

    expect(result.data).toHaveLength(2);
    result.data.forEach((item) => {
      expect(item).toBeInstanceOf(MedicationResponseDto);
      expect(
        Object.keys(
          instanceToPlain(item, { excludeExtraneousValues: true }),
        ).sort(),
      ).toEqual([
        'created_at',
        'dosage',
        'ends_on',
        'frequency_hours',
        'id',
        'name',
        'rxcui',
        'starts_on',
        'updated_at',
      ]);
    });
  });

  it('should return the pagination meta', async () => {
    const result = await controller.handle(req, new ListMedicationRequest());

    expect(result.meta).toEqual(meta);
  });

  it('should list the authenticated user medications with default pagination', async () => {
    await controller.handle(req, new ListMedicationRequest());

    expect(executeSpy).toHaveBeenCalledWith(req.user, {
      page: 1,
      perPage: 10,
    });
  });
});
