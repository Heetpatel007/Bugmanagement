// src/settings/dto/create-settings.dto.ts
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateSettingsDto {
  @IsNotEmpty()
  userId: string;

  @IsOptional()
  theme?: 'light' | 'dark' | 'auto';

  @IsOptional()
  region?: string;

  @IsOptional()
  dateFormat?: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY/DD/MM';

  @IsOptional()
  timeFormat?: '12h' | '24h';
}
