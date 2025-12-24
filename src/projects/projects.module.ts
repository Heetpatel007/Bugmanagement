import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from './entities/project.entity';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { RolesGuard } from '../guards/roles.guard';
import { User } from 'src/auth/entities/user.entity';
import { WorkItem } from 'src/bugs/entities/WorkItem.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Project, User, WorkItem])],
  providers: [ProjectsService, RolesGuard],
  controllers: [ProjectsController],
  exports: [ProjectsService],
})
export class ProjectsModule {}
    