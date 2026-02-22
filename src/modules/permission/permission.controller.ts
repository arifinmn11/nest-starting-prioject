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
import { PermissionService } from './permission.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { QueryPermissionDto } from './dto/query-permission.dto';
import { PermissionResponseDto } from './dto/permission-response.dto';
import {
  PaginationMetaDto,
  ApiPaginatedResponse,
  ApiSingleResponse,
  SingleApiResponseDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

// ─── Helper ────────────────────────────────────────────────────────────────────

function toPermission(data: any): PermissionResponseDto {
  return plainToInstance(PermissionResponseDto, data, {
    excludeExtraneousValues: true,
  });
}

// ─── Controller ────────────────────────────────────────────────────────────────

@ApiTags('Permissions')
@Controller({ path: 'permissions', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  // ── POST / ────────────────────────────────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('permissions:create')
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiCreatedResponse({
    description: 'Permission successfully created',
    type: SingleApiResponseDto(PermissionResponseDto),
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 409, description: 'Permission already exists' })
  async create(
    @Body() dto: CreatePermissionDto,
    @CurrentUser() user: any,
  ): Promise<PermissionResponseDto> {
    return toPermission(await this.permissionService.create(dto, user));
  }

  // ── GET / ─────────────────────────────────────────────────────────────────
  @Get()
  @Permissions('permissions:read')
  @ApiOperation({ summary: 'Get all permissions with pagination and filters' })
  @ApiPaginatedResponse(PermissionResponseDto, 'Paginated list of permissions')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryPermissionDto) {
    const { data, meta } = await this.permissionService.findAll(query);
    return {
      data: data.map(toPermission),
      meta: meta satisfies PaginationMetaDto,
    };
  }

  // ── GET /:id ──────────────────────────────────────────────────────────────
  @Get(':id')
  @Permissions('permissions:read')
  @ApiOperation({ summary: 'Get a permission by ID' })
  @ApiSingleResponse(PermissionResponseDto, 'Permission details')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async findOne(@Param('id') id: string): Promise<PermissionResponseDto> {
    return toPermission(await this.permissionService.findOne(id));
  }

  // ── PATCH /:id ────────────────────────────────────────────────────────────
  @Patch(':id')
  @Permissions('permissions:update')
  @ApiOperation({ summary: 'Update a permission' })
  @ApiSingleResponse(PermissionResponseDto, 'Permission successfully updated')
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePermissionDto,
    @CurrentUser() user: any,
  ): Promise<PermissionResponseDto> {
    return toPermission(await this.permissionService.update(id, dto, user));
  }

  // ── DELETE /:id ───────────────────────────────────────────────────────────
  @Delete(':id')
  @Permissions('permissions:delete')
  @ApiOperation({ summary: 'Soft delete a permission' })
  @ApiResponse({ status: 200, description: 'Permission successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.permissionService.remove(id);
  }
}
