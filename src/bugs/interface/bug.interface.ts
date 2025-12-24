import { CreateWorkItemDto } from '../dtos/create-work-item.dto';

export interface Bug extends CreateWorkItemDto {
  id: string;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}
