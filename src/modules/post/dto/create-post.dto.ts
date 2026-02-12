import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUnique } from '../../../common/validators';

export class CreatePostDto {
  @ApiProperty({
    example: 'Getting Started with NestJS',
    description: 'Post title',
  })
  @IsString()
  @IsNotEmpty()
  @IsUnique(
    { tableName: 'post', column: 'title' },
    {
      message: 'Post title must be unique',
    },
  )
  title: string;

  @ApiProperty({
    example: 'This is a comprehensive guide to getting started with NestJS...',
    description: 'Post content',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether the post is published',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  published?: boolean = false;
}
