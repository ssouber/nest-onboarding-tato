import { Inject, Injectable } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { mailConfig, MailConfigType } from '@config/mail.config';

export interface Mail {
  to: string;
  subject: string;
  text: string;
}

@Injectable()
export class MailService {
  private readonly transporter: Transporter;

  constructor(
    @Inject(mailConfig.KEY)
    private readonly config: MailConfigType,
  ) {
    this.transporter = createTransport({
      host: this.config.host,
      port: this.config.port,
    });
  }

  async send(mail: Mail): Promise<void> {
    await this.transporter.sendMail({
      from: {
        name: this.config.from.name,
        address: this.config.from.address,
      },
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
    });
  }
}
