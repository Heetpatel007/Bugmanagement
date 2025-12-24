import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConfirmSignupDto {
  @ApiProperty({
    description: 'The email address of the user confirming signup',
    example: 'user@example.com'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'The confirmation code sent to the user\'s email',
    example: '123456'
  })
  @IsString()
  @IsNotEmpty()
  confirmationCode: string;
}
