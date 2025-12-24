import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'The email of the user',
    example: 'user@example.com',
  })
  email: string;
  
  @ApiProperty({
    description: 'The role of the user',
    example: 'user',
    enum: ['admin', 'user', 'owner'],
  })
  role: string;
  
  @ApiProperty({
    description: 'The Cognito sub (unique identifier of the user)',
    example: 'abc123-def456-ghi789',
  })
  cognitoSub: string; 
}
