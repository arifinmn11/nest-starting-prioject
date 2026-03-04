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
import { TagService } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { QueryTagDto } from './dto/query-tag.dto';
import { TagResponseDto } from './dto/tag-response.dto';
import {
  ApiPaginatedResponse,
  ApiSingleResponse,
} from '../../common/dto/base-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Tags')
@Controller({ path: 'tags', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class TagController {
  constructor(private readonly tagService: TagService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('tags:create')
  @ApiOperation({ summary: 'Create a new tag' })
  @ApiSingleResponse(TagResponseDto, 'Tag created')
  @ApiResponse({ status: 409, description: 'Tag name or slug already exists' })
  async create(
    @Body() dto: CreateTagDto,
    @CurrentUser() user: any,
  ): Promise<TagResponseDto> {
    return plainToInstance(TagResponseDto, await this.tagService.create(dto, user), { excludeExtraneousValues: true });
  }

  @Get()
  @Permissions('tags:read')
  @ApiOperation({ summary: 'Get all tags' })
  @ApiPaginatedResponse(TagResponseDto, 'Paginated tag list')
  async findAll(@Query() query: QueryTagDto) {
    const result = await this.tagService.findAll(query);

    return {
      data: result.data.map(item => plainToInstance(TagResponseDto, item, { excludeExtraneousValues: true })),
      meta: result.meta,
    };
  }

  @Get(':id')
  @Permissions('tags:read')
  @ApiOperation({ summary: 'Get a tag by ID' })
  @ApiSingleResponse(TagResponseDto)
  async findOne(@Param('id') id: string): Promise<TagResponseDto> {
    return plainToInstance(TagResponseDto, await this.tagService.findOne(id), { excludeExtraneousValues: true });
  }

  @Patch(':id')
  @Permissions('tags:update')
  @ApiOperation({ summary: 'Update a tag' })
  @ApiSingleResponse(TagResponseDto)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTagDto,
    @CurrentUser() user: any,
  ): Promise<TagResponseDto> {
    return plainToInstance(TagResponseDto, await this.tagService.update(id, dto, user), { excludeExtraneousValues: true });
  }

  @Delete(':id')
  @Permissions('tags:delete')
  @ApiOperation({ summary: 'Permanently delete a tag' })
  @ApiResponse({ status: 200, description: 'Tag deleted' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.tagService.remove(id);
  }
}
