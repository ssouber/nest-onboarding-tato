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

  it.each([
    ['the first page', 1, 0],
    ['a later page', 3, 20],
  ])(
    "should fetch only the user's medications ordered by id for %s",
    async (_label: string, page: number, skip: number) => {
      await action.execute(user, new ListMedicationDto({ page, perPage: 10 }));

      expect(findAndCountSpy).toHaveBeenCalledWith({
        where: { user_id: 1 },
        order: { id: 'ASC' },
        skip,
        take: 10,
      });
    },
  );

  it('should return the fetched medications as data', async () => {
    const medications = [
      Object.assign(new Medication(), { id: 1, name: 'Ibuprofen' }),
      Object.assign(new Medication(), { id: 2, name: 'Acetaminophen' }),
    ];
    findAndCountSpy.mockResolvedValue([medications, 2]);

    const result = await action.execute(
      user,
      new ListMedicationDto({ page: 1, perPage: 10 }),
    );

    expect(result.data).toBe(medications);
  });

  it.each([
    ['no medications', 0, 10, 1],
    ['an exact multiple of the page size', 20, 10, 2],
    ['a partial last page', 25, 10, 3],
  ])(
    'should compute the last page when there are %s',
    async (
      _label: string,
      total: number,
      perPage: number,
      lastPage: number,
    ) => {
      findAndCountSpy.mockResolvedValue([[], total]);

      const result = await action.execute(
        user,
        new ListMedicationDto({ page: 1, perPage }),
      );

      expect(result.meta).toEqual({ lastPage, perPage, total });
    },
  );
});
