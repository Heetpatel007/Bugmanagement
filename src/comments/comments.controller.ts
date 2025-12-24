import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dtos/create-comment.dto';
import { UpdateCommentDto } from './dtos/update-comment.dto';
import { ReactCommentDto } from './dtos/react-comment.dto';
import { CognitoAuthGuard } from '../auth/guards/cognito.guard';
import { Request } from 'express';

interface AuthRequest extends Request {
  user: {
    sub: string; // cognitoSub
    email?: string;
    [key: string]: any;
  };
}

@Controller('comments')
@UseGuards(CognitoAuthGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post(':bugId')
  create(
    @Param('bugId') bugId: string,
    @Body() dto: CreateCommentDto,
    @Req() req: AuthRequest,
  ) {
    return this.commentsService.createComment(bugId, req.user, dto);
  }

  @Get(':bugId')
  findAll(@Param('bugId') bugId: string, @Req() req: AuthRequest) {
    return this.commentsService.getComments(bugId, req.user);
  }

  @Patch(':commentId')
  update(
    @Param('commentId') commentId: string,
    @Body() dto: UpdateCommentDto,
    @Req() req: AuthRequest,
  ) {
    return this.commentsService.updateComment(commentId, req.user, dto);
  }

  @Delete(':commentId')
  remove(@Param('commentId') commentId: string, @Req() req: AuthRequest) {
    return this.commentsService.deleteComment(commentId, req.user);
  }

  @Patch(':commentId/react')
  react(
    @Param('commentId') commentId: string,
    @Body() dto: ReactCommentDto,
    @Req() req: AuthRequest,
  ) {
    return this.commentsService.react(commentId, req.user, dto.action);
  }
}
