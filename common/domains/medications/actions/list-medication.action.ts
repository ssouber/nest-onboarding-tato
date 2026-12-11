import { Injectable } from '@nestjs/common';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { ListMedicationDto } from '@common/domains/medications/dto/request/list-medication.dto';
import { User } from '@common/domains/users/domain/user.entity';
import { PaginatedResult } from '@common/types/pagination.types';

@Injectable()
export class ListMedicationAction {
  async execute(
    user: User,
    listMedicationDto: ListMedicationDto,
  ): Promise<PaginatedResult<Medication>> {
    const { page, perPage } = listMedicationDto;

    const [medications, total] = await Medication.findAndCount({
      where: { user_id: user.id },
      order: { id: 'ASC' },
      skip: (page - 1) * perPage,
      take: perPage,
    });

    return {
      data: medications,
      meta: {
        lastPage: Math.max(Math.ceil(total / perPage), 1),
        perPage,
        total,
      },
    };
  }
}
