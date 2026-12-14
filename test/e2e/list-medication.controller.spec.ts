import { Test, TestingModule } from '@nestjs/testing';
import { ListMedicationController } from '@api/modules/medications/controllers/list-medication.controller';
import { ListMedicationRequest } from '@api/modules/medications/requests/list-medication.request';
import { ListMedicationAction } from '@common/domains/medications/actions/list-medication.action';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { MedicationResponseDto } from '@common/domains/medications/dto/response/medication-response.dto';
import { User } from '@common/domains/users/domain/user.entity';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

describe('ListMedicationController', () => {
  let controller: ListMedicationController;
  let executeSpy: jest.Mock;
  let req: AuthenticatedRequest;
  const meta = { lastPage: 1, perPage: 10, total: 2 };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ListMedicationController],
      providers: [
        {
          provide: ListMedicationAction,
          useValue: {
            execute: (executeSpy = jest.fn()),
          },
        },
      ],
    }).compile();

    controller = module.get<ListMedicationController>(ListMedicationController);

    req = {
      user: Object.assign(new User(), {
        id: 1,
        email: 'patient@example.com',
      }),
    } as AuthenticatedRequest;

    executeSpy.mockResolvedValue({
      data: [
        Object.assign(new Medication(), { id: 1, name: 'Ibuprofen' }),
        Object.assign(new Medication(), { id: 2, name: 'Acetaminophen' }),
      ],
      meta,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return the medications as MedicationResponseDto', async () => {
    const result = await controller.handle(req, new ListMedicationRequest());

    expect(result.data).toHaveLength(2);
    result.data.forEach((item) => {
      expect(item).toBeInstanceOf(MedicationResponseDto);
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
