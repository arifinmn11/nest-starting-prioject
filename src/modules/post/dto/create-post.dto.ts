import {
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsArray,
  IsUUID,
  MaxLength,
  IsUrl,
  IsDateString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({
    example: 'Getting Started with NestJS',
    description: 'Post title',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    example: 'getting-started-with-nestjs',
    description: 'URL slug (auto-generated from title if omitted)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  slug?: string;

  @ApiProperty({
    example:
      '<h2>Introduction</h2><p>NestJS is a progressive Node.js framework...</p>',
    description: 'Full HTML or markdown post content',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    example: 'A comprehensive guide to getting started with NestJS.',
    description: 'Short excerpt / summary shown in listing pages',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  excerpt?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/cover.jpg',
    description: 'Cover image URL',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  coverImage?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Publish the post immediately',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  published?: boolean = false;

  @ApiPropertyOptional({
    example: '2026-03-01T00:00:00Z',
    description:
      'Scheduled publish date (ISO 8601). Auto-set to now when published: true if omitted.',
  })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;

  // ── SEO ──────────────────────────────────────────────────────────────────────

  @ApiPropertyOptional({ example: 'Getting Started with NestJS | MyBlog' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  metaTitle?: string;

  @ApiPropertyOptional({
    example: 'Learn how to build scalable APIs with NestJS.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  metaDescription?: string;

  @ApiPropertyOptional({ example: 'nestjs, nodejs, typescript, api' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  metaKeywords?: string;

  // ── Relations ─────────────────────────────────────────────────────────────────

  @ApiPropertyOptional({
    example: ['123e4567-...', '456e7890-...'],
    description: 'Category IDs to attach to this post',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  categoryIds?: string[];

  @ApiPropertyOptional({
    example: ['123e4567-...'],
    description: 'Tag IDs to attach to this post',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  tagIds?: string[];
}
