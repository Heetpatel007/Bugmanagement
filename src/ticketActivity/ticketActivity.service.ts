import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketActivity } from './entities/ticket-Activity.entity';
@Injectable()
export class TicketActivityService {
  constructor(
    @InjectRepository(TicketActivity)
    private readonly activityRepo: Repository<TicketActivity>,
  ) {}

  async getActivityForTicket(ticketId: string) {
    const logs = await this.activityRepo.find({
      where: { workItemId: ticketId },
      order: { changedAt: 'ASC' },
    });

    if (!logs.length) {
      throw new NotFoundException('No activity found for this ticket');
    }

    return {
      success: true,
      meta: { count: logs.length },
      data: logs,
    };
  }
}
