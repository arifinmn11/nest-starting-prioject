import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

// ─── Nested: Permission inside Role ──────────────────────────────────────────
@Exclude()
export class RolePermissionResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'posts:create' })
  name: string;

  @Expose()
  @ApiProperty({ example: 'posts' })
  resource: string;

  @Expose()
  @ApiProperty({ example: 'create' })
  action: string;

  @Expose()
  @ApiPropertyOptional({ example: 'Allows creating posts' })
  description?: string | null;
}

// ─── Nested: Parent/Child role reference ─────────────────────────────────────
@Exclude()
export class RoleRefResponseDto {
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

// ─── Main Role DTO ────────────────────────────────────────────────────────────
@Exclude()
export class RoleResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'ADMIN' })
  name: string;

  @Expose()
  @ApiPropertyOptional({ example: 'Administrator role' })
  description?: string | null;

  @Expose()
  @ApiProperty({ example: 800 })
  level: number;

  @Expose()
  @ApiPropertyOptional({ example: null, nullable: true })
  parentRoleId?: string | null;

  @Expose()
  @ApiPropertyOptional({ type: () => RoleRefResponseDto, nullable: true })
  @Type(() => RoleRefResponseDto)
  parentRole?: RoleRefResponseDto | null;

  @Expose()
  @ApiPropertyOptional({ type: [RoleRefResponseDto] })
  @Type(() => RoleRefResponseDto)
  childRoles?: RoleRefResponseDto[];

  @Expose()
  @ApiPropertyOptional()
  _count?: { users: number; permissions: number };

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}

// ─── Role Permissions Response ────────────────────────────────────────────────
export class RolePermissionsResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  roleId: string;

  @ApiProperty({ type: [RolePermissionResponseDto] })
  permissions: RolePermissionResponseDto[];
}

// ─── Grouped Permissions (for role permission management UI) ──────────────────

/** One permission row inside a group — includes is_active (assigned to role). */
export class PermissionGroupItemDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'posts:create' })
  name: string;

  @ApiProperty({
    example: 'create',
    description: 'Action: read | create | update | delete',
  })
  action: string;

  @ApiPropertyOptional({ example: 'Allows creating posts' })
  description?: string | null;

  @ApiProperty({
    example: true,
    description: 'true = permission is currently assigned to this role',
  })
  is_active: boolean;
}

/** One menu/resource group with its permissions and optional children. */
export class PermissionGroupDto {
  @ApiProperty({
    example: 'posts',
    description: 'Resource key used as menu slug',
  })
  resource: string;

  @ApiProperty({ example: 'Posts', description: 'Human-readable menu label' })
  name: string;

  @ApiProperty({
    example: 'file-text',
    description: 'Lucide / Heroicons icon name',
  })
  icon: string;

  @ApiProperty({ example: '/posts', description: 'Frontend route path' })
  route: string;

  @ApiProperty({
    example: true,
    description:
      'true = at least one permission in this group is assigned to the role',
  })
  is_active: boolean;

  @ApiProperty({ type: [PermissionGroupItemDto] })
  permissions: PermissionGroupItemDto[];

  @ApiProperty({
    type: () => PermissionGroupDto,
    isArray: true,
    description:
      'Sub-menu groups (reserved for future hierarchy, currently always empty)',
  })
  children: PermissionGroupDto[];
}
