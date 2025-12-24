import { IsString, IsOptional } from 'class-validator';

export class CreateProfileDto {
//   @IsString()
//   userId: string;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsOptional()
  @IsString()
  fullName?: string;
}