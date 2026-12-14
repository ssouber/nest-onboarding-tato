import { Test, TestingModule } from '@nestjs/testing';
import { ShowMedicationAction } from '@common/domains/medications/actions/show-medication.action';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { User } from '@common/domains/users/domain/user.entity';
import { ModelNotFoundException } from '@common/exceptions/http/model-not-found.exception';

jest.mock('@common/domains/medications/domain/medication.entity');

describe('ShowMedicationAction', () => {
  let action: ShowMedicationAction;
  const owner = Object.assign(new User(), { id: 1 });
  const medication = Object.assign(new Medication(), {
    id: 10,
    user_id: owner.id,
    name: 'Ibuprofen',
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShowMedicationAction],
    }).compile();

    action = module.get<ShowMedicationAction>(ShowMedicationAction);
  });

  it('should be defined', () => {
    expect(action).toBeDefined();
  });

  it('should return the medication to its owner', () => {
    expect(action.execute(owner, medication)).toBe(medication);
  });

  it("should throw ModelNotFoundException for another user's medication", () => {
    const otherUser = Object.assign(new User(), { id: 2 });

    expect(() => action.execute(otherUser, medication)).toThrow(
      ModelNotFoundException,
    );
  });
});
