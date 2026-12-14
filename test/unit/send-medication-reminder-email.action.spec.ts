import { Test, TestingModule } from '@nestjs/testing';
import { SendMedicationReminderEmailAction } from '@common/domains/notifications/actions/send-medication-reminder-email.action';
import { User } from '@common/domains/users/domain/user.entity';
import { Mail, MailService } from '@common/services/mail/mail.service';

jest.mock('@common/domains/users/domain/user.entity');

describe('SendMedicationReminderEmailAction', () => {
  let action: SendMedicationReminderEmailAction;
  let mailService: { send: jest.Mock<Promise<void>, [Mail]> };
  let findUserSpy: jest.SpyInstance;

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

    findUserSpy = jest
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

    expect(findUserSpy).toHaveBeenCalledWith({ id: 1 });
    expect(mailService.send).toHaveBeenCalledTimes(1);
    expect(sentMail().to).toBe('patient@example.com');
  });

  it('should send the generic reminder message', async () => {
    await action.execute(1);

    expect(sentMail()).toMatchObject({
      subject: 'Medication reminder',
      text: 'A new medication reminder was set up in your account. Open the app to see it.',
    });
  });

  it('should propagate the error and send no email when the user lookup fails', async () => {
    const lookupError = new Error('User not found');
    findUserSpy.mockRejectedValue(lookupError);

    await expect(action.execute(1)).rejects.toBe(lookupError);
    expect(mailService.send).not.toHaveBeenCalled();
  });
});
