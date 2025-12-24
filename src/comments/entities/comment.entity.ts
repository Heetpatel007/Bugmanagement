import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Project } from '../../projects/entities/project.entity';
import { WorkItem } from '../../bugs/entities/WorkItem.entity';

@Entity()
export class Comment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  content: string;

  @ManyToOne(() => User, { eager: true })
  user: User;

  @ManyToOne(() => Project)
  project: Project;

  @ManyToOne(() => WorkItem)
  bug: WorkItem;

  @Column('text', { array: true, default: [] })
  likes: string[];

  @Column('text', { array: true, default: [] })
  dislikes: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
