import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Project } from '../../projects/entities/project.entity';
import { BugPriority } from '../enums/bug-priority.enum';
import { WorkItemStatus } from '../enums/work-item-status.enum';
import { TicketActivity } from '../../ticketActivity/entities/ticket-Activity.entity';

export enum WorkItemType {
  BUG = 'bug',
  TASK = 'task',
}

@Entity('work_items')
export class WorkItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

@Column({ nullable: true, unique: true })
bugCode?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: WorkItemStatus })
  status: WorkItemStatus;

  @Column({ type: 'enum', enum: BugPriority, default: BugPriority.MEDIUM })
  priority: BugPriority;

  @Column()
  assignee: string;

  @Column('text', { array: true, nullable: true })
  labels?: string[];

  @Column({ type: 'timestamp', nullable: true })
  dueDate?: Date;

  @Column({ type: 'jsonb', nullable: true })
  customFields: Record<string, any>;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column()
  createdBy: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column()
  updatedBy: string;

  @ManyToOne(() => Project, (project) => project.WorkItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @Column()
  projectId: string;

  @Column({ type: 'enum', enum: WorkItemType })
  type: WorkItemType;

  
  @OneToMany(() => TicketActivity, (activity) => activity.workItem, {
    cascade: true,
  })
  activities: TicketActivity[];
}
