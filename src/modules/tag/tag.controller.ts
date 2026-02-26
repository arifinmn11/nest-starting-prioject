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
  ApiOkResponse,
} from '@nestjs/swagger';
import { TagService } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { QueryTagDto } from './dto/query-tag.dto';
import { TagResponseDto } from './dto/tag-response.dto';
import { ApiPaginatedResponse } from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Tags')
@Controller({ path: 'tags', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('tags:create')
  @ApiOperation({ summary: 'Create a new tag' })
  @ApiCreatedResponse({ type: TagResponseDto, description: 'Tag created' })
  @ApiResponse({ status: 409, description: 'Tag name or slug already exists' })
  async create(@Body() dto: CreateTagDto): Promise<TagResponseDto> {
    return this.tagService.create(dto) as any;
  }

  @Get()
  @Permissions('tags:read')
  @ApiOperation({ summary: 'Get all tags' })
  @ApiPaginatedResponse(TagResponseDto, 'Paginated tag list')
  async findAll(@Query() query: QueryTagDto) {
    return this.tagService.findAll(query);
  }

  @Get(':id')
  @Permissions('tags:read')
  @ApiOperation({ summary: 'Get a tag by ID' })
  @ApiOkResponse({ type: TagResponseDto })
  async findOne(@Param('id') id: string): Promise<TagResponseDto> {
    return this.tagService.findOne(id) as any;
  }

  @Patch(':id')
  @Permissions('tags:update')
  @ApiOperation({ summary: 'Update a tag' })
  @ApiOkResponse({ type: TagResponseDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTagDto,
  ): Promise<TagResponseDto> {
    return this.tagService.update(id, dto) as any;
  }

  @Delete(':id')
  @Permissions('tags:delete')
  @ApiOperation({ summary: 'Permanently delete a tag' })
  @ApiResponse({ status: 200, description: 'Tag deleted' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.tagService.remove(id);
  }
}
