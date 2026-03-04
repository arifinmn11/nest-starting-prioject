import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class CommentAuthorDto {
  @Expose() @ApiProperty() id: string;
  @Expose() @ApiProperty() email: string;
  @Expose() @ApiPropertyOptional() firstName?: string | null;
  @Expose() @ApiPropertyOptional() lastName?: string | null;
}

export class CommentResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty()
  postId: string;

  @Expose()
  @ApiPropertyOptional({ nullable: true })
  userId: string | null;

  @Expose()
  @ApiPropertyOptional({ nullable: true })
  parentId: string | null;

  @Expose()
  @ApiProperty({ example: 'Great article!' })
  content: string;

  @Expose()
  @ApiProperty({ example: false })
  isApproved: boolean;

  @Expose()
  @ApiPropertyOptional({ type: () => CommentAuthorDto, nullable: true })
  @Type(() => CommentAuthorDto)
  user?: CommentAuthorDto | null;

  @Expose()
  @ApiPropertyOptional({ type: () => [CommentResponseDto] })
  @Type(() => CommentResponseDto)
  replies?: CommentResponseDto[];

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}
