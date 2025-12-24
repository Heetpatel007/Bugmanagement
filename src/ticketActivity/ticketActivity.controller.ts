import { Controller, Get, Param } from '@nestjs/common';
import { TicketActivityService } from './ticketActivity.service';
@Controller('ticketActivity')
export class TicketActivityController {
  constructor(private readonly service: TicketActivityService) {}

  @Get(':ticketId')
  getAll(@Param('ticketId') ticketId: string) {
    return this.service.getActivityForTicket(ticketId);
  }
}
