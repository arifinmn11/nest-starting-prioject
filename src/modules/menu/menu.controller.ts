import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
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
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { MenuResponseDto } from './dto/menu-response.dto';
import { ApiSingleResponse } from '../../common/dto/base-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

// ─── Helper ────────────────────────────────────────────────────────────────────

function toMenu(data: any): MenuResponseDto {
  return plainToInstance(MenuResponseDto, data, {
    excludeExtraneousValues: true,
  });
}

@ApiTags('Menus')
@Controller({ path: 'menus', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class MenuController {
  constructor(private readonly menuService: MenuService) { }

  // ── POST / ────────────────────────────────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('menus:create')
  @ApiOperation({ summary: 'Create a new menu item' })
  @ApiSingleResponse(MenuResponseDto, 'Menu successfully created')
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({
    status: 409,
    description: 'Menu for this resource already exists',
  })
  async create(
    @Body() dto: CreateMenuDto,
    @CurrentUser() user: any,
  ): Promise<MenuResponseDto> {
    return toMenu(await this.menuService.create(dto, user));
  }

  // ── GET / (tree) ──────────────────────────────────────────────────────────
  @Get()
  @Permissions('menus:read')
  @ApiOperation({
    summary: 'Get all menus as a tree (top-level with nested children)',
    description:
      'Returns only root menus; each includes its children. Use for sidebar rendering.',
  })
  @ApiResponse({ status: 200, description: 'Menu tree' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(): Promise<{ data: MenuResponseDto[] }> {
    const data = await this.menuService.findAll();
    return { data: data.map(toMenu) };
  }

  // ── GET /flat ─────────────────────────────────────────────────────────────
  @Get('flat')
  @Permissions('menus:read')
  @ApiOperation({ summary: 'Get all menus as a flat list (no nesting)' })
  @ApiResponse({ status: 200, description: 'Flat menu list' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAllFlat(): Promise<{ data: MenuResponseDto[] }> {
    const data = await this.menuService.findAllFlat();
    return { data: data.map(toMenu) };
  }

  // ── GET /:id ──────────────────────────────────────────────────────────────
  @Get(':id')
  @Permissions('menus:read')
  @ApiOperation({ summary: 'Get a menu item by ID' })
  @ApiSingleResponse(MenuResponseDto, 'Menu details')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async findOne(@Param('id') id: string): Promise<MenuResponseDto> {
    return toMenu(await this.menuService.findOne(id));
  }

  // ── PATCH /:id ────────────────────────────────────────────────────────────
  @Patch(':id')
  @Permissions('menus:update')
  @ApiOperation({ summary: 'Update a menu item' })
  @ApiSingleResponse(MenuResponseDto, 'Menu successfully updated')
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMenuDto,
    @CurrentUser() user: any,
  ): Promise<MenuResponseDto> {
    return toMenu(await this.menuService.update(id, dto, user));
  }

  // ── DELETE /:id ───────────────────────────────────────────────────────────
  @Delete(':id')
  @Permissions('menus:delete')
  @ApiOperation({ summary: 'Soft delete a menu item' })
  @ApiResponse({ status: 200, description: 'Menu successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.menuService.remove(id);
  }
}
