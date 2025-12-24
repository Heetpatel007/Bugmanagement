import { Module } from '@nestjs/common';
import { BugsController } from './bugs.controller';
import { WorkItemsService } from './bugs.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkItem } from './entities/WorkItem.entity';
import { Project } from 'src/projects/entities/project.entity';
import { TicketActivity } from 'src/ticketActivity/entities/ticket-Activity.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkItem, Project, TicketActivity])],
  controllers: [BugsController],
  providers: [WorkItemsService],
  exports: [WorkItemsService],
})
export class BugsModule {}
