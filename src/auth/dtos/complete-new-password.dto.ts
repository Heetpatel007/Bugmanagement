import { IsEmail, IsNotEmpty } from 'class-validator';

export class CompleteNewPasswordDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  temporaryPassword: string;

  @IsNotEmpty()
  newPassword: string;
}
