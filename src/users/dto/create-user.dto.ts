import { IsNotEmpty, Min } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @Min(4)
  username: string;

  @IsNotEmpty()
  @Min(8)
  password: string;
}
