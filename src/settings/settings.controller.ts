// src/settings/settings.controller.ts
import { Controller, Post, Get, Patch, Param, Body } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { CreateSettingsDto } from './dtos/create-settings.dto';
import { UpdateSettingDto } from './dtos/update-setting.dto';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Post()
  create(@Body() dto: CreateSettingsDto) {
    return this.settingsService.create(dto);
  }

  @Get(':userId')
  find(@Param('userId') userId: string) {
    return this.settingsService.findByUserId(userId);
  }

  @Patch(':userId')
  update(@Param('userId') userId: string, @Body() dto: UpdateSettingDto) {
    return this.settingsService.update(userId, dto);
  }

  @Patch(':userId/clear')
  clear(@Param('userId') userId: string) {
    return this.settingsService.clear(userId);
  }
}
