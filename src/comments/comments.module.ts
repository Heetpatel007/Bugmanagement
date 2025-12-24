import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { Comment } from './entities/comment.entity';
import { WorkItem } from '../bugs/entities/WorkItem.entity';
import { Project } from '../projects/entities/project.entity';
import { User } from '../auth/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Comment, WorkItem, Project,User])],
  providers: [CommentsService],
  controllers: [CommentsController],
})
export class CommentsModule {}
