import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    example: '123e4567-...',
    description: 'Post ID to comment on',
  })
  @IsUUID()
  postId: string;

  @ApiProperty({ example: 'Great article!', description: 'Comment content' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content: string;

  @ApiPropertyOptional({
    example: null,
    description: 'Parent comment ID for threaded replies',
    nullable: true,
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
