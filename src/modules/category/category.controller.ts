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
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { CategoryResponseDto } from './dto/category-response.dto';
import {
  ApiPaginatedResponse,
  ApiSingleResponse,
} from '../../common/dto/base-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Categories')
@Controller({ path: 'categories', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('categories:create')
  @ApiOperation({ summary: 'Create a new category' })
  @ApiSingleResponse(CategoryResponseDto, 'Category created')
  @ApiResponse({ status: 409, description: 'Name or slug already exists' })
  async create(
    @Body() dto: CreateCategoryDto,
    @CurrentUser() user: any,
  ): Promise<CategoryResponseDto> {
    return plainToInstance(CategoryResponseDto, await this.categoryService.create(dto, user), { excludeExtraneousValues: true });
  }

  @Get()
  @Permissions('categories:read')
  @ApiOperation({ summary: 'Get all categories' })
  @ApiPaginatedResponse(CategoryResponseDto, 'Paginated category list')
  async findAll(@Query() query: QueryCategoryDto) {
    const result = await this.categoryService.findAll(query);
    return {
      data: result.data.map(item => plainToInstance(CategoryResponseDto, item, { excludeExtraneousValues: true })),
      meta: result.meta,
    };
  }

  @Get(':id')
  @Permissions('categories:read')
  @ApiOperation({ summary: 'Get a category by ID' })
  @ApiSingleResponse(CategoryResponseDto)
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findOne(@Param('id') id: string): Promise<CategoryResponseDto> {
    return plainToInstance(CategoryResponseDto, await this.categoryService.findOne(id), { excludeExtraneousValues: true });
  }

  @Patch(':id')
  @Permissions('categories:update')
  @ApiOperation({ summary: 'Update a category' })
  @ApiSingleResponse(CategoryResponseDto)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser() user: any,
  ): Promise<CategoryResponseDto> {
    return plainToInstance(CategoryResponseDto, await this.categoryService.update(id, dto, user), { excludeExtraneousValues: true });
  }

  @Delete(':id')
  @Permissions('categories:delete')
  @ApiOperation({ summary: 'Soft delete a category' })
  @ApiResponse({ status: 200, description: 'Category deleted' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.categoryService.remove(id);
  }
}
