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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiOkResponse,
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
} from './dto/role-response.dto';
import {
  PaginatedResponseDto,
  PaginationMetaDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

const RolePaginatedDto = PaginatedResponseDto(RoleResponseDto);

@ApiTags('Roles')
@Controller({ path: 'roles', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('roles:create')
  @ApiOperation({ summary: 'Create a new role' })
  @ApiCreatedResponse({
    description: 'Role successfully created',
    type: RoleResponseDto,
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
    const role = await this.roleService.create(dto, user);
    return plainToInstance(RoleResponseDto, role, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @Permissions('roles:read')
  @ApiOperation({ summary: 'Get all roles with pagination' })
  @ApiOkResponse({
    description: 'Paginated list of roles',
    type: RolePaginatedDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryRoleDto) {
    const result = await this.roleService.findAll(query);
    return {
      data: plainToInstance(RoleResponseDto, result.data, {
        excludeExtraneousValues: true,
      }),
      meta: result.meta satisfies PaginationMetaDto,
    };
  }

  @Get(':id')
  @Permissions('roles:read')
  @ApiOperation({ summary: 'Get a role by ID' })
  @ApiOkResponse({ description: 'Role details', type: RoleResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async findOne(@Param('id') id: string): Promise<RoleResponseDto> {
    const role = await this.roleService.findOne(id);
    return plainToInstance(RoleResponseDto, role, {
      excludeExtraneousValues: true,
    });
  }

  @Patch(':id')
  @Permissions('roles:update')
  @ApiOperation({ summary: 'Update a role' })
  @ApiOkResponse({
    description: 'Role successfully updated',
    type: RoleResponseDto,
  })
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
    const role = await this.roleService.update(id, dto, user);
    return plainToInstance(RoleResponseDto, role, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @Permissions('roles:delete')
  @ApiOperation({ summary: 'Soft delete a role' })
  @ApiOkResponse({ description: 'Role successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.roleService.remove(id);
  }

  @Post(':id/permissions')
  @Permissions('roles:update')
  @ApiOperation({ summary: 'Assign permissions to a role' })
  @ApiOkResponse({
    description: 'Permissions successfully assigned',
    type: RolePermissionsResponseDto,
  })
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
    return {
      roleId: result.roleId,
      permissions: plainToInstance(
        RolePermissionResponseDto,
        result.permissions,
        {
          excludeExtraneousValues: true,
        },
      ),
    };
  }

  @Get(':id/permissions')
  @Permissions('roles:read')
  @ApiOperation({ summary: 'Get all permissions for a role' })
  @ApiOkResponse({
    description: 'List of permissions for the role',
    type: RolePermissionsResponseDto,
  })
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
    return {
      roleId: result.roleId,
      permissions: plainToInstance(
        RolePermissionResponseDto,
        result.permissions,
        {
          excludeExtraneousValues: true,
        },
      ),
    };
  }
}
