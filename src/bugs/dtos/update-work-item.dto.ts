import { IsOptional, IsString, IsEnum, IsArray, IsDateString } from 'class-validator';
import { WorkItemStatus } from '../enums/work-item-status.enum';
import { BugPriority } from '../enums/bug-priority.enum';
import { WorkItemType } from '../entities/WorkItem.entity';

export class UpdateWorkItemDto {
  @IsOptional()
  @IsString()
  title?: string;


  @IsString()
@IsOptional()
bugCode?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(WorkItemStatus)
  status?: WorkItemStatus;

  @IsOptional()
  @IsEnum(BugPriority)
  priority?: BugPriority;

  @IsOptional()
  @IsString()
  assignee?: string;

  @IsOptional()
  @IsArray()
  labels?: string[];

  @IsOptional()
  @IsDateString()
  dueDate?: Date;

  @IsOptional()
  customFields?: Record<string, any>;

  @IsOptional()
  @IsEnum(WorkItemType)
  type?: WorkItemType;
}
