import { Controller, Post, Body, Get, Param, Req, UseGuards, Delete } from '@nestjs/common';
import { WorkItemsService } from './bugs.service';
import { CreateWorkItemDto } from './dtos/create-work-item.dto';
import { UpdateWorkItemDto } from './dtos/update-work-item.dto';
import { Patch, Put } from '@nestjs/common';
import { CognitoAuthGuard } from 'src/auth/guards/cognito.guard';

@Controller('bugs')
@UseGuards(CognitoAuthGuard)
export class BugsController {
  constructor(private readonly WorkItemsService: WorkItemsService) { }

  @Post()
  async createBug(@Body() dto: CreateWorkItemDto, @Req() req) {
    return this.WorkItemsService.createWorkItem(dto.projectId, dto, req.user);
  }


  @Get()
  async getAllBugs() {
    return this.WorkItemsService.findAll();
  }

  @Get('project/:projectId')
  async getBugsByProject(@Param('projectId') projectId: string, @Req() req) {
    return this.WorkItemsService.findByProject(projectId, req.user);
  }

  @Get('bug/:bugId')
  async getBugDetail(@Param('bugId') bugId: string, @Req() req) {
    return this.WorkItemsService.findOne(bugId, req.user);
  }

  @Patch(':id')
  async patchBug(
    @Param('id') bugId: string,
    @Body() updateDto: UpdateWorkItemDto,
    @Req() req,
  ) {
    return this.WorkItemsService.patchWorkItem(bugId, updateDto, req.user);
  }

  @Put(':id')
  async updateBug(
    @Param('id') bugId: string,
    @Body() updateDto: UpdateWorkItemDto,
    @Req() req,
  ) {
    return this.WorkItemsService.updateWorkItem(bugId, updateDto, req.user);
  }

  @Delete(':id')
  async deleteBug(
    @Param('id') bugId: string,
    @Req() req: any,
  ) {
    return this.WorkItemsService.deleteWorkItem(bugId, req.user);
  }

}