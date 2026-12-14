import { Test, TestingModule } from '@nestjs/testing';
import { SendMedicationReminderEmailAction } from '@common/domains/notifications/actions/send-medication-reminder-email.action';
import { User } from '@common/domains/users/domain/user.entity';
import { Mail, MailService } from '@common/services/mail/mail.service';

jest.mock('@common/domains/users/domain/user.entity');

describe('SendMedicationReminderEmailAction', () => {
  let action: SendMedicationReminderEmailAction;
  let mailService: { send: jest.Mock<Promise<void>, [Mail]> };

  const sentMail = (): Mail => mailService.send.mock.calls[0][0];

  beforeEach(async () => {
    mailService = {
      send: jest.fn<Promise<void>, [Mail]>().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendMedicationReminderEmailAction,
        { provide: MailService, useValue: mailService },
      ],
    }).compile();

    action = module.get<SendMedicationReminderEmailAction>(
      SendMedicationReminderEmailAction,
    );

    jest
      .spyOn(User, 'findOneByOrFail')
      .mockResolvedValue(
        Object.assign(new User(), { id: 1, email: 'patient@example.com' }),
      );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(action).toBeDefined();
  });

  it("should send exactly one email to the user's address", async () => {
    await action.execute(1);

    expect(mailService.send).toHaveBeenCalledTimes(1);
    expect(sentMail().to).toBe('patient@example.com');
  });

  it('should not include the medication name in the subject or body', async () => {
    await action.execute(1);

    const { subject, text } = sentMail();

    expect(`${subject} ${text}`).not.toMatch(/ibuprofen/i);
  });
});
