import { ConfigType, registerAs } from '@nestjs/config';

export const rxnormConfig = registerAs('rxnorm', () => ({
  baseUrl: process.env.RXNORM_BASE_URL!,
}));

export type RxNormConfigType = ConfigType<typeof rxnormConfig>;
