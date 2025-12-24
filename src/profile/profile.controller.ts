import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  BadRequestException,
  Request,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { CreateProfileDto, UpdateProfileDto } from './dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CognitoAuthGuard } from 'src/auth/guards/cognito.guard';

@Controller('profile')
@UseGuards(CognitoAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  create(@Request() req, @Body() dto: CreateProfileDto) {
    const userId = req.user?.sub; 
    return this.profileService.create(userId, dto);
  }

  @Get()
  find(@Request() req) {
    const userId = req.user?.sub;
    return this.profileService.findByUserId(userId);
  }

  @Patch()
  update(@Request() req, @Body() dto: UpdateProfileDto) {
    const userId = req.user?.sub;
    return this.profileService.update(userId, dto);
  }

  @Post('avatar')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async createAvatar(@Request() req, @UploadedFile() file: Express.Multer.File) {
    const userId = req.user?.sub;
    this.validateFile(file);
    return this.profileService.createAvatar(userId, file);
  }

  @Patch('avatar')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async updateAvatar(@Request() req, @UploadedFile() file: Express.Multer.File) {
    const userId = req.user?.sub;
    this.validateFile(file);
    return this.profileService.updateAvatar(userId, file);
  }

  private validateFile(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Only JPG, PNG, or WEBP images are allowed');
    }

    const MAX_SIZE_MB = 2;
    const maxSizeBytes = MAX_SIZE_MB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      throw new BadRequestException(`File too large. Max allowed size is ${MAX_SIZE_MB} MB`);
    }
  }
}
