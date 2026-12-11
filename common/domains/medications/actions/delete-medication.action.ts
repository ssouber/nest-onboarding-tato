import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { ShowMedicationAction } from '@common/domains/medications/actions/show-medication.action';

@Injectable()
export class DeleteMedicationAction {
  constructor(private readonly showMedicationAction: ShowMedicationAction) {}

  async execute(user: User, medication: Medication): Promise<void> {
    this.showMedicationAction.execute(user, medication);

    await medication.softRemove();
  }
}
