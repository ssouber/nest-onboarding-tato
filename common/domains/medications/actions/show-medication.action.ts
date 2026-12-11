import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { ModelNotFoundException } from '@common/exceptions/http/model-not-found.exception';

@Injectable()
export class ShowMedicationAction {
  execute(user: User, medication: Medication): Medication {
    if (medication.user_id !== user.id) {
      throw new ModelNotFoundException('Medication not found');
    }

    return medication;
  }
}
