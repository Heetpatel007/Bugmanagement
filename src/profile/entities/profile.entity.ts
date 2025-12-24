// src/profile/entities/profile.entity.ts
export class Profile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
