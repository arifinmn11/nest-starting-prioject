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
  ApiCreatedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { MenuResponseDto } from './dto/menu-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Menus')
@Controller({ path: 'menus', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  // ── POST / ────────────────────────────────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('menus:create')
  @ApiOperation({ summary: 'Create a new menu item' })
  @ApiCreatedResponse({
    description: 'Menu successfully created',
    type: MenuResponseDto,
  })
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
    return this.menuService.create(dto, user) as any;
  }

  // ── GET / (tree) ──────────────────────────────────────────────────────────
  @Get()
  @Permissions('menus:read')
  @ApiOperation({
    summary: 'Get all menus as a tree (top-level with nested children)',
    description:
      'Returns only root menus; each includes its children. Use for sidebar rendering.',
  })
  @ApiOkResponse({ description: 'Menu tree', type: [MenuResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(): Promise<MenuResponseDto[]> {
    return this.menuService.findAll() as any;
  }

  // ── GET /flat ─────────────────────────────────────────────────────────────
  @Get('flat')
  @Permissions('menus:read')
  @ApiOperation({ summary: 'Get all menus as a flat list (no nesting)' })
  @ApiOkResponse({ description: 'Flat menu list', type: [MenuResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAllFlat(): Promise<MenuResponseDto[]> {
    return this.menuService.findAllFlat() as any;
  }

  // ── GET /:id ──────────────────────────────────────────────────────────────
  @Get(':id')
  @Permissions('menus:read')
  @ApiOperation({ summary: 'Get a menu item by ID' })
  @ApiOkResponse({ description: 'Menu details', type: MenuResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async findOne(@Param('id') id: string): Promise<MenuResponseDto> {
    return this.menuService.findOne(id) as any;
  }

  // ── PATCH /:id ────────────────────────────────────────────────────────────
  @Patch(':id')
  @Permissions('menus:update')
  @ApiOperation({ summary: 'Update a menu item' })
  @ApiOkResponse({
    description: 'Menu successfully updated',
    type: MenuResponseDto,
  })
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
    return this.menuService.update(id, dto, user) as any;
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
