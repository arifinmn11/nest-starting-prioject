import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

// ─── Auth user shape (returned inside login/register/me) ─────────────────────
@Exclude()
export class AuthUserResponseDto {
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

  // Hidden: password, deletedAt, isActive, createdAt, updatedAt, createdBy, updatedBy
}

// ─── Login / Register response ────────────────────────────────────────────────
export class AuthTokenResponseDto {
  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  refreshToken: string;
}

// ─── Refresh token response ───────────────────────────────────────────────────
export class RefreshTokenResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  refreshToken: string;
}

// ─── Logout response ──────────────────────────────────────────────────────────
export class LogoutResponseDto {
  @ApiProperty({ example: 'Logged out successfully' })
  message: string;
}

// ─── Me response ──────────────────────────────────────────────────────────────
export class MeResponseDto {
  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;
}

// ─── Menu access response ─────────────────────────────────────────────────────

/** One menu item — the resource the user can access and which actions are allowed. */
export class MenuItemResponseDto {
  @ApiProperty({
    example: 'posts',
    description: 'Resource identifier (menu slug)',
  })
  resource: string;

  @ApiProperty({ example: 'Posts', description: 'Human-readable menu label' })
  name: string;

  @ApiProperty({ example: 'file-text', description: 'Lucide icon name' })
  icon: string;

  @ApiProperty({ example: '/posts', description: 'Frontend route path' })
  route: string;

  @ApiPropertyOptional({
    example: null,
    nullable: true,
    description: 'Parent resource identifier, null for root nodes',
  })
  parentId: string | null;

  @ApiProperty({
    example: ['read', 'create', 'update', 'delete'],
    description: 'Actions the user is allowed to perform on this resource',
  })
  actions: string[];

  @ApiPropertyOptional({
    type: () => [MenuItemResponseDto],
    description: 'Nested child menu items (up to 3 levels total)',
  })
  children?: MenuItemResponseDto[];
}

/** Full menu-access payload returned by GET /auth/me/menus. */
export class MenusResponseDto {
  @ApiProperty({
    type: [MenuItemResponseDto],
    description: 'Menus (resources) the user can access, grouped by resource',
  })
  menus: MenuItemResponseDto[];

  @ApiProperty({
    example: ['posts:read', 'posts:create', 'users:read'],
    description: 'Flat list of all permission strings the user holds',
  })
  permissions: string[];

  @ApiProperty({
    type: [String],
    example: ['ADMIN', 'EDITOR'],
    description: 'Names of the roles assigned to the user',
  })
  roles: string[];
}
