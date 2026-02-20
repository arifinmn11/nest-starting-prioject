import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

@Exclude()
export class PostAuthorResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'john.doe@example.com' })
  email: string;

  @Expose()
  @ApiPropertyOptional({ example: 'John' })
  firstName?: string | null;

  @Expose()
  @ApiPropertyOptional({ example: 'Doe' })
  lastName?: string | null;
}

@Exclude()
export class PostResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'Getting Started with NestJS' })
  title: string;

  @Expose()
  @ApiProperty({ example: 'This is a comprehensive guide...' })
  content: string;

  @Expose()
  @ApiProperty({ example: false })
  published: boolean;

  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  authorId: string;

  @Expose()
  @ApiPropertyOptional({ type: () => PostAuthorResponseDto })
  @Type(() => PostAuthorResponseDto)
  author?: PostAuthorResponseDto;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  // Internal audit fields — NOT exposed:
  //   deletedAt, createdBy, updatedBy, password
}
