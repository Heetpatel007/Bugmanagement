import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  IsDateString,
} from 'class-validator';
import { WorkItemStatus } from '../enums/work-item-status.enum';
import { BugPriority } from '../enums/bug-priority.enum';
import { WorkItemType } from '../entities/WorkItem.entity';

export class CreateWorkItemDto {
  @IsString()
  @IsNotEmpty()
  title: string;


  @IsString()
@IsOptional()
bugCode?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(WorkItemStatus)
  status: WorkItemStatus;

  @IsEnum(BugPriority)
  priority: BugPriority;

  @IsString()
  @IsNotEmpty()
  assignee: string;

  @IsArray()
  @IsOptional()
  labels?: string[];

  @IsDateString()
  @IsOptional()
  dueDate?: Date;

  @IsOptional()
  customFields?: Record<string, any>;

  @IsNotEmpty()
  @IsString()
  projectId: string;

  @IsEnum(WorkItemType)
  type: WorkItemType;
}
