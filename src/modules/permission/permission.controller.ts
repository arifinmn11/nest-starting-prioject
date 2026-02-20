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
import { PermissionService } from './permission.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { QueryPermissionDto } from './dto/query-permission.dto';
import { PermissionResponseDto } from './dto/permission-response.dto';
import {
  PaginatedResponseDto,
  PaginationMetaDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

const PermissionPaginatedDto = PaginatedResponseDto(PermissionResponseDto);

@ApiTags('Permissions')
@Controller({ path: 'permissions', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('permissions:create')
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiCreatedResponse({
    description: 'Permission successfully created',
    type: PermissionResponseDto,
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
    const permission = await this.permissionService.create(dto, user);
    return plainToInstance(PermissionResponseDto, permission, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @Permissions('permissions:read')
  @ApiOperation({ summary: 'Get all permissions with pagination' })
  @ApiOkResponse({
    description: 'Paginated list of permissions',
    type: PermissionPaginatedDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryPermissionDto) {
    const result = await this.permissionService.findAll(query);
    return {
      data: plainToInstance(PermissionResponseDto, result.data, {
        excludeExtraneousValues: true,
      }),
      meta: result.meta satisfies PaginationMetaDto,
    };
  }

  @Get(':id')
  @Permissions('permissions:read')
  @ApiOperation({ summary: 'Get a permission by ID' })
  @ApiOkResponse({
    description: 'Permission details',
    type: PermissionResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async findOne(@Param('id') id: string): Promise<PermissionResponseDto> {
    const permission = await this.permissionService.findOne(id);
    return plainToInstance(PermissionResponseDto, permission, {
      excludeExtraneousValues: true,
    });
  }

  @Patch(':id')
  @Permissions('permissions:update')
  @ApiOperation({ summary: 'Update a permission' })
  @ApiOkResponse({
    description: 'Permission successfully updated',
    type: PermissionResponseDto,
  })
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
    const permission = await this.permissionService.update(id, dto, user);
    return plainToInstance(PermissionResponseDto, permission, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @Permissions('permissions:delete')
  @ApiOperation({ summary: 'Soft delete a permission' })
  @ApiOkResponse({ description: 'Permission successfully deleted' })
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
