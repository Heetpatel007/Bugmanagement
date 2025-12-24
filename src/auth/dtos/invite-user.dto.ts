import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteUserDto {
  @ApiProperty({
    description: 'The email of the user to invite',
    example: 'user@example.com'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'The role to assign to the user',
    example: 'user',
    enum: ['admin', 'user', 'owner']
  })
  @IsString()
  role: string;
}
