import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkItem } from './entities/WorkItem.entity';
import { CreateWorkItemDto } from './dtos/create-work-item.dto';
import { ForbiddenException } from '@nestjs/common';
import { Project } from 'src/projects/entities/project.entity';
import { UpdateWorkItemDto } from './dtos/update-work-item.dto';
import { WorkItemStatus } from './enums/work-item-status.enum';
import { TicketActivity } from 'src/ticketActivity/entities/ticket-Activity.entity';

@Injectable()
export class WorkItemsService {
  constructor(
    @InjectRepository(WorkItem)
    private readonly WorkItemRepository: Repository<WorkItem>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(TicketActivity)
    private readonly activityRepository: Repository<TicketActivity>,
  ) {}

  async createWorkItem(projectId: string, dto: CreateWorkItemDto, user: any) {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: ['members'],
    });

    if (!project) {
      throw new NotFoundException(`Project with id ${projectId} not found`);
    }

    const isMember = project.members.some((m) => m.cognitoSub === user.sub);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this project');
    }

    if (dto.type === 'bug' && !dto.bugCode) {
      throw new BadRequestException('Bug code is required when type is BUG');
    }

    if (dto.bugCode) {
      const existing = await this.WorkItemRepository.findOne({
        where: { bugCode: dto.bugCode },
      });
      if (existing) {
        throw new BadRequestException(
          `Bug code "${dto.bugCode}" already exists`,
        );
      }
    }

    const workItem = this.WorkItemRepository.create({
      ...dto,
      project,
      status: dto.status as WorkItemStatus,
      createdBy: user.sub,
      updatedBy: user.sub,
    });

    await this.WorkItemRepository.save(workItem);

    const activities: TicketActivity[] = [];

    const fieldsToLog = [
      'bugCode', // <-- added here
      'title',
      'description',
      'status',
      'priority',
      'assignee',
      'labels',
      'dueDate',
      'customFields',
      'projectId',
      'type',
    ];

    for (const field of fieldsToLog) {
      const value = (workItem as any)[field];
      if (value !== undefined && value !== null) {
        activities.push(
          this.activityRepository.create({
            workItemId: workItem.id,
            changedBy: user.sub,
            field,
            oldValue: null,
            newValue:
              typeof value === 'object'
                ? JSON.stringify(value)
                : value.toString(),
            changedAt: new Date(),
          }),
        );
      }
    }

    activities.push(
      this.activityRepository.create({
        workItemId: workItem.id,
        changedBy: user.sub,
        field: 'CREATED',
        oldValue: null,
        newValue: `WorkItem created by ${user.sub}`,
        changedAt: new Date(),
      }),
    );

    if (activities.length) {
      await this.activityRepository.save(activities);
    }

    return {
      meta: { status: 201, message: 'WorkItem created successfully' },
      success: true,
      data: workItem,
    };
  }

  async patchWorkItem(WorkItemId: string, dto: UpdateWorkItemDto, user: any) {
    const workItem = await this.WorkItemRepository.findOne({
      where: { id: WorkItemId },
      relations: ['project', 'project.members'],
    });

    if (!workItem)
      throw new NotFoundException(`WorkItem with id ${WorkItemId} not found`);

    const userSub = user.cognitoSub || user.sub || user.username;

    const isMember = workItem.project.members.some(
      (m) => m.cognitoSub === userSub,
    );
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this project');
    }

    if (dto.bugCode) {
      const existing = await this.WorkItemRepository.findOne({
        where: { bugCode: dto.bugCode },
      });
      if (existing && existing.id !== workItem.id) {
        throw new BadRequestException(
          `Bug code "${dto.bugCode}" already exists`,
        );
      }
    }

    if (dto.customFields !== undefined) {
      workItem.customFields = { ...workItem.customFields, ...dto.customFields };
      delete dto.customFields;
    }

    const forbiddenFields = [
      'id',
      'projectId',
      'createdAt',
      'createdBy',
      'updatedAt',
      'updatedBy',
      'project',
    ];

    const activities: TicketActivity[] = [];
    const updatedFields: string[] = [];

    for (const key of Object.keys(dto)) {
      if (dto[key] !== undefined && !forbiddenFields.includes(key)) {
        const oldValue = (workItem as any)[key];
        const newValue = dto[key];

        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          activities.push(
            this.activityRepository.create({
              workItemId: workItem.id,
              changedBy: userSub,
              field: key,
              oldValue:
                typeof oldValue === 'object'
                  ? JSON.stringify(oldValue)
                  : (oldValue?.toString() ?? null),
              newValue:
                typeof newValue === 'object'
                  ? JSON.stringify(newValue)
                  : (newValue?.toString() ?? null),
              changedAt: new Date(),
            }),
          );

          (workItem as any)[key] = newValue;
          updatedFields.push(key);
        }
      }
    }

    workItem.updatedBy = userSub;
    workItem.updatedAt = new Date();

    await this.WorkItemRepository.save(workItem);
    if (activities.length) await this.activityRepository.save(activities);

    return {
      success: true,
      message: 'WorkItem patched successfully',
      meta: {
        status: 200,
        updatedFields,
        activityCount: activities.length,
        updatedBy: userSub,
        updatedAt: workItem.updatedAt,
      },
      data: workItem,
    };
  }

  async updateWorkItem(WorkItemId: string, dto: UpdateWorkItemDto, user: any) {
    const workItem = await this.WorkItemRepository.findOne({
      where: { id: WorkItemId },
      relations: ['project', 'project.members'],
    });

    if (!workItem)
      throw new NotFoundException(`WorkItem with id ${WorkItemId} not found`);

    const userSub = user.cognitoSub || user.sub || user.username;
    const isMember = workItem.project.members.some(
      (m) => m.cognitoSub === userSub,
    );
    if (!isMember) {
      throw new ForbiddenException(
        `You are not a member of this project. userSub=${userSub}`,
      );
    }

    if (dto.bugCode) {
      const existing = await this.WorkItemRepository.findOne({
        where: { bugCode: dto.bugCode },
      });
      if (existing && existing.id !== workItem.id) {
        throw new BadRequestException(
          `Bug code "${dto.bugCode}" already exists`,
        );
      }
    }

    const activities: TicketActivity[] = [];
    const changedFields: { field: string; oldValue: any; newValue: any }[] = [];

    if (dto.customFields !== undefined) {
      const oldValue = workItem.customFields;
      const newValue = { ...workItem.customFields, ...dto.customFields };
      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        activities.push(
          this.activityRepository.create({
            workItemId: workItem.id,
            changedBy: userSub,
            field: 'customFields',
            oldValue: JSON.stringify(oldValue),
            newValue: JSON.stringify(newValue),
            changedAt: new Date(),
          }),
        );
        changedFields.push({ field: 'customFields', oldValue, newValue });
      }
      workItem.customFields = newValue;
      delete dto.customFields;
    }

    const forbiddenFields = [
      'id',
      'projectId',
      'createdAt',
      'createdBy',
      'updatedAt',
      'updatedBy',
      'project',
    ];
    for (const key of Object.keys(dto)) {
      if (dto[key] !== undefined && !forbiddenFields.includes(key)) {
        const oldValue = (workItem as any)[key];
        const newValue = dto[key];
        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          activities.push(
            this.activityRepository.create({
              workItemId: workItem.id,
              changedBy: userSub,
              field: key,
              oldValue:
                typeof oldValue === 'object'
                  ? JSON.stringify(oldValue)
                  : (oldValue?.toString() ?? null),
              newValue:
                typeof newValue === 'object'
                  ? JSON.stringify(newValue)
                  : (newValue?.toString() ?? null),
              changedAt: new Date(),
            }),
          );
          changedFields.push({ field: key, oldValue, newValue });
          (workItem as any)[key] = newValue;
        }
      }
    }

    workItem.updatedBy = userSub;
    workItem.updatedAt = new Date();

    await this.WorkItemRepository.save(workItem);
    if (activities.length) await this.activityRepository.save(activities);

    return {
      success: true,
      message: 'WorkItem updated successfully',
      meta: {
        status: 200,
        updatedBy: userSub,
        updatedAt: workItem.updatedAt,
        changesCount: changedFields.length,
        changedFields: changedFields.map((f) => f.field),
      },
      data: {
        workItem,
        changes: changedFields,
      },
    };
  }

  async findOne(WorkItemId: string, user: any) {
    const WorkItem = await this.WorkItemRepository.findOne({
      where: { id: WorkItemId },
      relations: ['project', 'project.members', 'activities'],
    });

    if (!WorkItem) {
      throw new NotFoundException('WorkItem not found');
    }

    const isMember = WorkItem.project.members.some(
      (m) => m.cognitoSub === user.sub,
    );

    if (!isMember) {
      throw new ForbiddenException('You are not a member of this project');
    }

    return {
      meta: { status: 200, message: 'WorkItem fetched successfully' },
      data: {
        id: WorkItem.id,
        title: WorkItem.title,
        description: WorkItem.description,
        status: WorkItem.status,
        priority: WorkItem.priority,
        assignee: WorkItem.assignee,
        labels: WorkItem.labels,
        dueDate: WorkItem.dueDate,
        customFields: WorkItem.customFields,
        type: WorkItem.type,
        createdAt: WorkItem.createdAt,
        updatedAt: WorkItem.updatedAt,
        project: {
          id: WorkItem.project.id,
          name: WorkItem.project.projectName,
          team: WorkItem.project.teamName,
        },
        members: WorkItem.project.members.map((m) => ({
          id: m.id,
          email: m.email,
          role: m.role,
        })),
        activities:
          WorkItem.activities?.map((act) => ({
            id: act.id,
            field: act.field,
            oldValue: act.oldValue,
            newValue: act.newValue,
            changedBy: act.changedBy,
            changedAt: act.changedAt,
          })) || [],
      },
    };
  }

  async findAll(): Promise<WorkItem[]> {
    return this.WorkItemRepository.find();
  }

  async findByProject(projectId: string, user: any) {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: ['members', 'WorkItems'],
    });

    if (!project) {
      throw new NotFoundException(`Project with id ${projectId} not found`);
    }

    const isMember = project.members.some((m) => m.cognitoSub === user.sub);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this project');
    }

    return {
      meta: { status: 200, message: 'WorkItems fetched successfully' },
      data: project.WorkItems.map((WorkItem) => ({
        id: WorkItem.id,
        title: WorkItem.title,
        description: WorkItem.description,
        status: WorkItem.status,
        createdAt: WorkItem.createdAt,
        updatedAt: WorkItem.updatedAt,
      })),
    };
  }

  async deleteWorkItem(WorkItemId: string, user: any) {
    const workItem = await this.WorkItemRepository.findOne({
      where: { id: WorkItemId },
      relations: ['project', 'project.members'],
    });

    if (!workItem) {
      throw new NotFoundException(`WorkItem with id ${WorkItemId} not found`);
    }

    const userSub = user.cognitoSub || user.sub || user.username;
    const isMember = workItem.project.members.some(
      (m) => m.cognitoSub === userSub,
    );

    if (!isMember) {
      throw new ForbiddenException('You are not a member of this project');
    }

    const deletedSnapshot = {
      id: workItem.id,
      title: workItem.title,
      status: workItem.status,
      priority: workItem.priority,
    };

    await this.WorkItemRepository.remove(workItem);

    return {
      success: true,
      message: `WorkItem with id ${WorkItemId} deleted successfully`,
      meta: {
        status: 200,
        deletedBy: userSub,
        deletedAt: new Date(),
        workItemId: WorkItemId,
      },
      data: {
        deleted: deletedSnapshot,
      },
    };
  }
}
