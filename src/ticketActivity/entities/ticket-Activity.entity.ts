import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { WorkItem } from '../../bugs/entities/WorkItem.entity';

@Entity('ticket_activity')
export class TicketActivity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => WorkItem, (workItem) => workItem.activities, { onDelete: 'CASCADE' })
  workItem: WorkItem;

  @Column()
  workItemId: string; // FK to WorkItem

  @Column()
  changedBy: string; // user email or userId

  @Column()
  field: string;

  @Column({ type: 'text', nullable: true })
oldValue: string | null;

@Column({ type: 'text', nullable: true })
newValue: string | null;

  @CreateDateColumn()
  changedAt: Date;
}
