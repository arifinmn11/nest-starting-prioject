import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

// ─── Nested: User inside ActivityLog ─────────────────────────────────────────
@Exclude()
export class ActivityLogUserResponseDto {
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

// ─── Main ActivityLog DTO ─────────────────────────────────────────────────────
@Exclude()
export class ActivityLogResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    nullable: true,
  })
  userId?: string | null;

  @Expose()
  @ApiProperty({ example: 'create' })
  action: string;

  @Expose()
  @ApiProperty({ example: 'Post' })
  entity: string;

  @Expose()
  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    nullable: true,
  })
  entityId?: string | null;

  @Expose()
  @ApiPropertyOptional({ example: { title: 'My Post' }, nullable: true })
  metadata?: Record<string, any> | null;

  @Expose()
  @ApiPropertyOptional({
    type: () => ActivityLogUserResponseDto,
    nullable: true,
  })
  @Type(() => ActivityLogUserResponseDto)
  user?: ActivityLogUserResponseDto | null;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;
}
