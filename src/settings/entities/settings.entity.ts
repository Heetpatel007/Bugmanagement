// src/settings/entities/settings.entity.ts
export class Settings {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'auto';
  region: string;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY/DD/MM';
  timeFormat: '12h' | '24h';
  createdAt: Date;
  updatedAt: Date;
}
