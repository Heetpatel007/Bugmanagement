import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { CreateCommentDto } from './dtos/create-comment.dto';
import { UpdateCommentDto } from './dtos/update-comment.dto';
import { WorkItem } from '../bugs/entities/WorkItem.entity';
import { Project } from '../projects/entities/project.entity';
import { User } from '../auth/entities/user.entity';
import { HttpStatus } from '@nestjs/common';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,
    @InjectRepository(WorkItem)
    private readonly bugRepo: Repository<WorkItem>,
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private async getCurrentUser(reqUser: any): Promise<User> {
    const user = await this.userRepo.findOne({ where: { cognitoSub: reqUser.sub } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private buildResponse(data: any, requestedBy: string, statusCode: number) {
    return {
      success: true,
      meta: {
        count: Array.isArray(data) ? data.length : data ? 1 : 0,
        timestamp: new Date().toISOString(),
        requestedBy,
        statusCode,
      },
      data: data ?? null,
    };
  }

  async createComment(bugId: string, reqUser: any, dto: CreateCommentDto) {
    const user = await this.getCurrentUser(reqUser);

    const bug = await this.bugRepo.findOne({
      where: { id: bugId },
      relations: ['project', 'project.members'],
    });
    if (!bug) throw new NotFoundException('Bug not found');

    const isMember = bug.project.members.some((m) => m.id === user.id);
    if (!isMember) throw new ForbiddenException('Not part of this project');

    const comment = this.commentRepo.create({
      content: dto.content,
      user,
      bug,
      project: bug.project,
    });

    const saved = await this.commentRepo.save(comment);
    return this.buildResponse(saved, reqUser.sub, HttpStatus.CREATED);
  }

  async getComments(bugId: string, reqUser: any) {
    const user = await this.getCurrentUser(reqUser);

    const bug = await this.bugRepo.findOne({
      where: { id: bugId },
      relations: ['project', 'project.members'],
    });
    if (!bug) throw new NotFoundException('Bug not found');

    const isMember = bug.project.members.some((m) => m.id === user.id);
    if (!isMember) throw new ForbiddenException('Not part of this project');

    const comments = await this.commentRepo.find({
      where: { bug: { id: bugId } },
      order: { createdAt: 'ASC' },
    });

    return this.buildResponse(comments, reqUser.sub, HttpStatus.OK);
  }

  async updateComment(commentId: string, reqUser: any, dto: UpdateCommentDto) {
    const user = await this.getCurrentUser(reqUser);

    const comment = await this.commentRepo.findOne({
      where: { id: commentId },
      relations: ['user'],
    });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.user.id !== user.id)
      throw new ForbiddenException('Not your comment');

    comment.content = dto.content;
    const updated = await this.commentRepo.save(comment);

    return this.buildResponse(updated, reqUser.sub, HttpStatus.OK);
  }

  async deleteComment(commentId: string, reqUser: any) {
    const user = await this.getCurrentUser(reqUser);

    const comment = await this.commentRepo.findOne({
      where: { id: commentId },
      relations: ['user'],
    });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.user.id !== user.id)
      throw new ForbiddenException('Not your comment');

    await this.commentRepo.delete(comment.id);
    return this.buildResponse({ deleted: true, id: commentId }, reqUser.sub, HttpStatus.OK);
  }

  async react(commentId: string, reqUser: any, action: 'like' | 'dislike') {
    const user = await this.getCurrentUser(reqUser);

    const comment = await this.commentRepo.findOne({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('Comment not found');

    const userId = user.id;

    comment.likes = comment.likes.filter((id) => id !== userId);
    comment.dislikes = comment.dislikes.filter((id) => id !== userId);

    if (action === 'like') comment.likes.push(userId);
    if (action === 'dislike') comment.dislikes.push(userId);

    const updated = await this.commentRepo.save(comment);
    return this.buildResponse(updated, reqUser.sub, HttpStatus.OK);
  }
}
