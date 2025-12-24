import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { WorkItem } from '../../bugs/entities/WorkItem.entity';
import { OneToMany } from 'typeorm';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  projectName: string;

  @Column()
  teamName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToMany(() => User, (user) => user.projects)
  members: User[];

  @OneToMany(() => WorkItem, (WorkItem) => WorkItem.project)
  WorkItems: WorkItem[];

}   
