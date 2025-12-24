import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class ConfirmForgotPasswordDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  confirmationCode: string;

  @IsNotEmpty()
  @MinLength(8)
  newPassword: string;
}
