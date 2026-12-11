import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { MailService } from '@common/services/mail/mail.service';

@Injectable()
export class SendMedicationReminderEmailAction {
  constructor(private readonly mailService: MailService) {}

  async execute(userId: number): Promise<void> {
    const user = await User.findOneByOrFail({ id: userId });

    await this.mailService.send({
      to: user.email,
      subject: 'Medication reminder',
      text: 'A new medication reminder was set up in your account. Open the app to see it.',
    });
  }
}
