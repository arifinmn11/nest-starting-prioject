import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  ClassSerializerInterceptor,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRoleDto } from './dto/query-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import {
  RoleResponseDto,
  RolePermissionsResponseDto,
  RolePermissionResponseDto,
  PermissionGroupDto,
} from './dto/role-response.dto';
import {
  PaginationMetaDto,
  ApiPaginatedResponse,
  ApiSingleResponse,
  SingleApiResponseDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

// ─── Helpers ───────────────────────────────────────────────────────────────────

function toRole(data: any): RoleResponseDto {
  return plainToInstance(RoleResponseDto, data, {
    excludeExtraneousValues: true,
  });
}

function toRolePermissions(
  roleId: string,
  permissions: any[],
): RolePermissionsResponseDto {
  return {
    roleId,
    permissions: plainToInstance(RolePermissionResponseDto, permissions, {
      excludeExtraneousValues: true,
    }),
  };
}

// ─── Controller ────────────────────────────────────────────────────────────────

@ApiTags('Roles')
@Controller({ path: 'roles', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  // ── POST / ────────────────────────────────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('roles:create')
  @ApiOperation({ summary: 'Create a new role' })
  @ApiCreatedResponse({
    description: 'Role successfully created',
    type: SingleApiResponseDto(RoleResponseDto),
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 409, description: 'Role already exists' })
  async create(
    @Body() dto: CreateRoleDto,
    @CurrentUser() user: any,
  ): Promise<RoleResponseDto> {
    return toRole(await this.roleService.create(dto, user));
  }

  // ── GET / ─────────────────────────────────────────────────────────────────
  @Get()
  @Permissions('roles:read')
  @ApiOperation({ summary: 'Get all roles with pagination and filters' })
  @ApiPaginatedResponse(RoleResponseDto, 'Paginated list of roles')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryRoleDto) {
    const { data, meta } = await this.roleService.findAll(query);
    return {
      data: data.map(toRole),
      meta: meta satisfies PaginationMetaDto,
    };
  }

  // ── GET /:id ──────────────────────────────────────────────────────────────
  @Get(':id')
  @Permissions('roles:read')
  @ApiOperation({ summary: 'Get a role by ID' })
  @ApiSingleResponse(RoleResponseDto, 'Role details')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async findOne(@Param('id') id: string): Promise<RoleResponseDto> {
    return toRole(await this.roleService.findOne(id));
  }

  // ── PATCH /:id ────────────────────────────────────────────────────────────
  @Patch(':id')
  @Permissions('roles:update')
  @ApiOperation({ summary: 'Update a role' })
  @ApiSingleResponse(RoleResponseDto, 'Role successfully updated')
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() user: any,
  ): Promise<RoleResponseDto> {
    return toRole(await this.roleService.update(id, dto, user));
  }

  // ── DELETE /:id ───────────────────────────────────────────────────────────
  @Delete(':id')
  @Permissions('roles:delete')
  @ApiOperation({ summary: 'Soft delete a role' })
  @ApiResponse({ status: 200, description: 'Role successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.roleService.remove(id);
  }

  // ── POST /:id/permissions ─────────────────────────────────────────────────
  @Post(':id/permissions')
  @Permissions('roles:update')
  @ApiOperation({ summary: 'Assign permissions to a role' })
  @ApiSingleResponse(
    RolePermissionsResponseDto,
    'Permissions successfully assigned',
  )
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role or permission not found' })
  async assignPermissions(
    @Param('id') id: string,
    @Body() dto: AssignPermissionsDto,
  ): Promise<RolePermissionsResponseDto> {
    const result = await this.roleService.assignPermissions(id, dto);
    return toRolePermissions(result.roleId, result.permissions);
  }

  // ── GET /:id/permissions ──────────────────────────────────────────────────
  @Get(':id/permissions')
  @Permissions('roles:read')
  @ApiOperation({
    summary: 'Get all permissions assigned to a role (flat list)',
  })
  @ApiSingleResponse(
    RolePermissionsResponseDto,
    'List of permissions for the role',
  )
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async getPermissions(
    @Param('id') id: string,
  ): Promise<RolePermissionsResponseDto> {
    const result = await this.roleService.getPermissions(id);
    return toRolePermissions(result.roleId, result.permissions);
  }

  // ── GET /:id/permissions/grouped ──────────────────────────────────────────
  @Get(':id/permissions/grouped')
  @Permissions('roles:read')
  @ApiOperation({
    summary: 'Get all permissions grouped by resource/menu for a role',
    description:
      'Returns every active permission in the system grouped by resource ' +
      '(menu), with is_active=true for permissions already assigned to this role. ' +
      'Use this to build a permission-assignment UI.',
  })
  @ApiResponse({
    status: 200,
    description: 'Grouped permissions with is_active flags',
    type: [PermissionGroupDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async getGroupedPermissions(
    @Param('id') id: string,
  ): Promise<PermissionGroupDto[]> {
    return this.roleService.getGroupedPermissions(id);
  }
}
