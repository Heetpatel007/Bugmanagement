// src/profile/profile.module.ts
import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { AwsService } from '../aws/aws.service';

@Module({
  controllers: [ProfileController],
  providers: [ProfileService, AwsService],
})
export class ProfileModule {}
