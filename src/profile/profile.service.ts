import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateProfileDto, UpdateProfileDto } from './dto';
import { AwsService } from '../aws/aws.service';
import * as crypto from 'crypto';

@Injectable()
export class ProfileService {
  private profiles: any[] = [];

  constructor(private readonly awsService: AwsService) {}

  create(userId: string, dto: CreateProfileDto) {
    const newProfile = {
      id: crypto.randomUUID(),
      userId, // ✅ store Cognito userId
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.profiles.push(newProfile);
    return newProfile;
  }

  findByUserId(userId: string) {
   
    return this.profiles.find((p) => p.userId === userId);
  }

  async update(userId: string, dto: UpdateProfileDto) {
    const profile = this.findByUserId(userId);
    if (!profile) throw new NotFoundException('Profile not found');

    Object.assign(profile, dto, { updatedAt: new Date() });
    return profile;
  }

  async createAvatar(userId: string, file: Express.Multer.File) {
    const profile = this.findByUserId(userId);
    if (!profile) throw new NotFoundException('Profile not found');

    if (profile.avatarUrl) {
      throw new BadRequestException('Avatar already exists. Use PATCH to update.');
    }

    const avatarUrl = await this.awsService.uploadFile(file, 'avatars');
    profile.avatarUrl = avatarUrl;
    profile.updatedAt = new Date();

    return { avatarUrl };
  }

  async updateAvatar(userId: string, file: Express.Multer.File) {
    const profile = this.findByUserId(userId);
    if (!profile) throw new NotFoundException('Profile not found');

    if (!profile.avatarUrl) {
      throw new BadRequestException('No existing avatar found. Use POST to upload first.');
    }

    await this.awsService.deleteFile(profile.avatarUrl);

    const avatarUrl = await this.awsService.uploadFile(file, 'avatars');
    profile.avatarUrl = avatarUrl;
    profile.updatedAt = new Date();

    return { avatarUrl };
  }
}
