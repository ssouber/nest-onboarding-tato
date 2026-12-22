import { Test, TestingModule } from '@nestjs/testing';
import { DeleteMedicationAction } from '@common/domains/medications/actions/delete-medication.action';
import { ShowMedicationAction } from '@common/domains/medications/actions/show-medication.action';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { User } from '@common/domains/users/domain/user.entity';
import { ModelNotFoundException } from '@common/exceptions/http/model-not-found.exception';

jest.mock('@common/domains/medications/domain/medication.entity');

describe('DeleteMedicationAction', () => {
  let action: DeleteMedicationAction;
  let medication: Medication;
  let softRemoveSpy: jest.SpyInstance;
  const owner = Object.assign(new User(), { id: 1 });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeleteMedicationAction, ShowMedicationAction],
    }).compile();

    action = module.get<DeleteMedicationAction>(DeleteMedicationAction);

    medication = Object.assign(new Medication(), {
      id: 10,
      user_id: owner.id,
      name: 'Ibuprofen',
    });
    softRemoveSpy = jest.spyOn(medication, 'softRemove');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(action).toBeDefined();
  });

  it('should soft delete the medication of its owner', async () => {
    await action.execute(owner, medication);

    expect(softRemoveSpy).toHaveBeenCalledTimes(1);
  });

  it("should throw ModelNotFoundException and keep another user's medication", async () => {
    const otherUser = Object.assign(new User(), { id: 2 });

    await expect(action.execute(otherUser, medication)).rejects.toThrow(
      ModelNotFoundException,
    );
    expect(softRemoveSpy).not.toHaveBeenCalled();
  });
});
