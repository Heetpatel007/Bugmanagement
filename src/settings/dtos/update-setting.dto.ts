// src/settings/dto/update-settings.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateSettingsDto } from './create-settings.dto';

export class UpdateSettingDto extends PartialType(CreateSettingsDto) {}
