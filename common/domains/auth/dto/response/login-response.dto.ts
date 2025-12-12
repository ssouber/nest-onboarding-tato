import { plainToInstance } from 'class-transformer';

export class LoginResponseDto {
  constructor(accessToken: string) {
    return plainToInstance(LoginResponseDto, { accessToken });
  }

  accessToken: string;
}
