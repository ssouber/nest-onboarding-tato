import { Test, TestingModule } from '@nestjs/testing';
import { ListMedicationAction } from '@common/domains/medications/actions/list-medication.action';
import { ListMedicationDto } from '@common/domains/medications/dto/request/list-medication.dto';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { User } from '@common/domains/users/domain/user.entity';

jest.mock('@common/domains/medications/domain/medication.entity');

describe('ListMedicationAction', () => {
  let action: ListMedicationAction;
  let findAndCountSpy: jest.SpyInstance;
  const user = Object.assign(new User(), { id: 1 });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ListMedicationAction],
    }).compile();

    action = module.get<ListMedicationAction>(ListMedicationAction);

    findAndCountSpy = jest
      .spyOn(Medication, 'findAndCount')
      .mockResolvedValue([[], 0]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(action).toBeDefined();
  });

  it("should fetch only the user's medications for the requested page", async () => {
    await action.execute(user, new ListMedicationDto({ page: 3, perPage: 10 }));

    expect(findAndCountSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { user_id: 1 },
        skip: 20,
        take: 10,
      }),
    );
  });

  it.each([
    [0, 10, 1],
    [20, 10, 2],
    [25, 10, 3],
  ])(
    'should report %i total with %i per page as %i last page',
    async (total: number, perPage: number, lastPage: number) => {
      findAndCountSpy.mockResolvedValue([[], total]);

      const result = await action.execute(
        user,
        new ListMedicationDto({ page: 1, perPage }),
      );

      expect(result.meta).toEqual({ lastPage, perPage, total });
    },
  );
});
