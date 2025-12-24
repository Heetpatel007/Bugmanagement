import { IsIn } from 'class-validator';

export class ReactCommentDto {
  @IsIn(['like', 'dislike'])
  action: 'like' | 'dislike';
}
