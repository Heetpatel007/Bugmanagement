// src/settings/settings.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSettingsDto } from './dtos/create-settings.dto';
import { UpdateSettingDto } from './dtos/update-setting.dto';
@Injectable()
export class SettingsService {
  private settings: any[] = [];

  create(dto: CreateSettingsDto) {
    const newSettings = {
      id: crypto.randomUUID(),
      ...dto,
      theme: dto.theme || 'light',
      region: dto.region || 'Asia/Kolkata',
      dateFormat: dto.dateFormat || 'DD/MM/YYYY',
      timeFormat: dto.timeFormat || '12h',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.settings.push(newSettings);
    return newSettings;
  }

  findByUserId(userId: string) {
    return this.settings.find((s) => s.userId === userId);
  }

  update(userId: string, dto: UpdateSettingDto) {
    const setting = this.findByUserId(userId);
    if (!setting) throw new NotFoundException('Settings not found');
    Object.assign(setting, dto, { updatedAt: new Date() });
    return setting;
  }

  clear(userId: string) {
    const setting = this.findByUserId(userId);
    if (!setting) throw new NotFoundException('Settings not found');
    setting.theme = 'light';
    setting.region = 'Asia/Kolkata';
    setting.dateFormat = 'DD/MM/YYYY';
    setting.timeFormat = '12h';
    return setting;
  }
}
