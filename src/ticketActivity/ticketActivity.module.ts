import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketActivityController } from './ticketActivity.controller';
import { TicketActivityService } from './ticketActivity.service';
import { TicketActivity } from './entities/ticket-Activity.entity';
import { WorkItem } from '../bugs/entities/WorkItem.entity';
@Module({
  imports: [TypeOrmModule.forFeature([TicketActivity, WorkItem])],
  controllers: [TicketActivityController],
  providers: [TicketActivityService],
})
export class TicketActivityModule {}
