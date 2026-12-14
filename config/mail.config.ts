import { ConfigType, registerAs } from '@nestjs/config';

export const mailConfig = registerAs('mail', () => ({
  host: process.env.MAIL_HOST!,
  port: parseInt(process.env.MAIL_PORT ?? '1025', 10),
  from: {
    address: process.env.MAIL_FROM_ADDRESS!,
    name: process.env.MAIL_FROM_NAME!,
  },
}));

export type MailConfigType = ConfigType<typeof mailConfig>;
