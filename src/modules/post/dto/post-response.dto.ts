import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

// ─── Nested DTOs ───────────────────────────────────────────────────────────────

@Exclude()
export class PostAuthorResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;
  @Expose() @ApiProperty({ example: 'john.doe@example.com' }) email: string;
  @Expose() @ApiPropertyOptional({ example: 'John' }) firstName?: string | null;
  @Expose() @ApiPropertyOptional({ example: 'Doe' }) lastName?: string | null;
}

export class PostCategoryDto {
  @Expose() @ApiProperty() id: string;
  @Expose() @ApiProperty() name: string;
  @Expose() @ApiProperty() slug: string;
}

export class PostTagDto {
  @Expose() @ApiProperty() id: string;
  @Expose() @ApiProperty() name: string;
  @Expose() @ApiProperty() slug: string;
}

// ─── Main Response ─────────────────────────────────────────────────────────────

@Exclude()
export class PostResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;
  @Expose()
  @ApiProperty({ example: 'Getting Started with NestJS' })
  title: string;
  @Expose()
  @ApiProperty({ example: 'getting-started-with-nestjs' })
  slug: string;
  @Expose()
  @ApiProperty({ example: 'This is a comprehensive guide...' })
  content: string;
  @Expose()
  @ApiPropertyOptional({ example: 'A short summary...', nullable: true })
  excerpt: string | null;
  @Expose()
  @ApiPropertyOptional({
    example: 'https://example.com/cover.jpg',
    nullable: true,
  })
  coverImage: string | null;
  @Expose() @ApiProperty({ example: false }) published: boolean;
  @Expose() @ApiPropertyOptional({ nullable: true }) publishedAt: Date | null;
  @Expose()
  @ApiPropertyOptional({
    example: 5,
    nullable: true,
    description: 'Estimated reading time in minutes',
  })
  readingTime: number | null;

  // SEO
  @Expose() @ApiPropertyOptional({ nullable: true }) metaTitle: string | null;
  @Expose() @ApiPropertyOptional({ nullable: true }) metaDescription:
    | string
    | null;
  @Expose() @ApiPropertyOptional({ nullable: true }) metaKeywords:
    | string
    | null;

  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  authorId: string;
  @Expose()
  @ApiPropertyOptional({ type: () => PostAuthorResponseDto })
  @Type(() => PostAuthorResponseDto)
  author?: PostAuthorResponseDto;

  @Expose()
  @ApiPropertyOptional({ type: () => [PostCategoryDto] })
  get categories(): PostCategoryDto[] {
    return (this as any)._categories?.map((pc: any) => pc.category) ?? [];
  }

  @Expose()
  @ApiPropertyOptional({ type: () => [PostTagDto] })
  get tags(): PostTagDto[] {
    return (this as any)._tags?.map((pt: any) => pt.tag) ?? [];
  }

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;
  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}
