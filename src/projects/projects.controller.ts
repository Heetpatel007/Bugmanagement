import { Controller, Get, Post, Body, Param, Patch, Delete } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { UseGuards, UsePipes, ValidationPipe, Req } from '@nestjs/common';
import { CognitoAuthGuard } from 'src/auth/guards/cognito.guard';
import { RolesGuard } from 'src/auth/guards/cognito.guard';
import { Roles } from 'src/common/decorators/roles.decorator';


@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) { }

  @Post()
  @UseGuards(CognitoAuthGuard, RolesGuard)
  @UsePipes(new ValidationPipe())
  @Roles('owner')
  @Post()
  async create(@Body() dto: CreateProjectDto, @Req() req) {
    return this.projectsService.create(dto, req.user);
  }


  @Get()
  @UseGuards(CognitoAuthGuard, RolesGuard)
  findAll(@Req() req) {
    return this.projectsService.findAll(req.user);
  }

  @Get(':id')
  @UseGuards(CognitoAuthGuard, RolesGuard)
  findOne(@Param('id') id: string, @Req() req) {
    return this.projectsService.findOne(id, req.user);
  }


  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }
}
