import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

// ─── Nested: Role reference inside User ──────────────────────────────────────
@Exclude()
export class UserRoleRefResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'ADMIN' })
  name: string;

  @Expose()
  @ApiPropertyOptional({ example: 800 })
  level?: number;
}

// ─── Main User DTO ────────────────────────────────────────────────────────────
@Exclude()
export class UserResponseDto {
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

  @Expose()
  @ApiProperty({ example: true })
  isActive: boolean;

  @Expose()
  @ApiPropertyOptional()
  _count?: { roles: number; posts: number };

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  // Hidden: password, deletedAt, createdBy, updatedBy
}

// ─── User Roles Response ──────────────────────────────────────────────────────
export class UserRolesResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  userId: string;

  @ApiProperty({ type: [UserRoleRefResponseDto] })
  @Type(() => UserRoleRefResponseDto)
  roles: UserRoleRefResponseDto[];
}
