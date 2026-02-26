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
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { plainToInstance } from 'class-transformer';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { PostResponseDto } from './dto/post-response.dto';
import {
  PaginationMetaDto,
  ApiPaginatedResponse,
  ApiSingleResponse,
  SingleApiResponseDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  imageStorage,
  imageFileFilter,
  MAX_FILE_SIZE,
} from '../../common/utils/upload.util';

// ─── Helper ────────────────────────────────────────────────────────────────────

function toPost(data: any): PostResponseDto {
  // Map pivot categories/tags into plain arrays expected by the DTO getters
  data._categories = data.categories;
  data._tags = data.tags;
  return plainToInstance(PostResponseDto, data, {
    excludeExtraneousValues: true,
  });
}

// ─── Controller ────────────────────────────────────────────────────────────────

@ApiTags('Posts')
@Controller({ path: 'posts', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class PostController {
  constructor(private readonly postService: PostService) {}

  // ── POST / ────────────────────────────────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('posts:create')
  @ApiOperation({ summary: 'Create a new post' })
  @ApiCreatedResponse({
    description: 'Post successfully created',
    type: SingleApiResponseDto(PostResponseDto),
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 409, description: 'Slug already taken' })
  async create(
    @Body() dto: CreatePostDto,
    @CurrentUser() user: any,
  ): Promise<PostResponseDto> {
    return toPost(await this.postService.create(dto, user));
  }

  // ── GET / ─────────────────────────────────────────────────────────────────
  @Get()
  @Permissions('posts:read')
  @ApiOperation({
    summary: 'Get all posts with pagination, search, and filters',
  })
  @ApiPaginatedResponse(PostResponseDto, 'Paginated list of posts')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryPostDto) {
    const { data, meta } = await this.postService.findAll(query);
    return {
      data: data.map(toPost),
      meta: meta satisfies PaginationMetaDto,
    };
  }

  // ── GET /slug/:slug ───────────────────────────────────────────────────────
  @Get('slug/:slug')
  @Permissions('posts:read')
  @ApiOperation({ summary: 'Get a published post by slug (public-friendly)' })
  @ApiSingleResponse(PostResponseDto, 'Post details')
  @ApiResponse({ status: 404, description: 'Post not found' })
  async findBySlug(@Param('slug') slug: string): Promise<PostResponseDto> {
    return toPost(await this.postService.findBySlug(slug));
  }

  // ── GET /:id ──────────────────────────────────────────────────────────────
  @Get(':id')
  @Permissions('posts:read')
  @ApiOperation({ summary: 'Get a post by ID' })
  @ApiSingleResponse(PostResponseDto, 'Post details')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async findOne(@Param('id') id: string): Promise<PostResponseDto> {
    return toPost(await this.postService.findOne(id));
  }

  // ── PATCH /:id ────────────────────────────────────────────────────────────
  @Patch(':id')
  @Permissions('posts:update')
  @ApiOperation({ summary: 'Update a post' })
  @ApiSingleResponse(PostResponseDto, 'Post successfully updated')
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @CurrentUser() user: any,
  ): Promise<PostResponseDto> {
    return toPost(await this.postService.update(id, dto, user));
  }

  // ── DELETE /:id ───────────────────────────────────────────────────────────
  @Delete(':id')
  @Permissions('posts:delete')
  @ApiOperation({ summary: 'Soft delete a post' })
  @ApiResponse({ status: 200, description: 'Post successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ): Promise<void> {
    await this.postService.remove(id, user);
  }

  // ── PATCH /:id/publish ────────────────────────────────────────────────────
  @Patch(':id/publish')
  @Permissions('posts:update')
  @ApiOperation({ summary: 'Toggle post publish status' })
  @ApiSingleResponse(PostResponseDto, 'Post publish status toggled')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async togglePublish(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ): Promise<PostResponseDto> {
    return toPost(await this.postService.togglePublish(id, user));
  }

  // ── POST /:id/cover-image ───────────────────────────────────────
  @Post(':id/cover-image')
  @Permissions('posts:update')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: imageStorage,
      fileFilter: imageFileFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  @ApiOperation({ summary: 'Upload a cover image for a post' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Image file (JPEG, PNG, WebP, GIF — max 5 MB)',
        },
      },
    },
  })
  @ApiSingleResponse(PostResponseDto, 'Cover image uploaded and post updated')
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async uploadCoverImage(
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|gif)$/ }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: any,
  ): Promise<PostResponseDto> {
    return toPost(await this.postService.uploadCoverImage(id, file, user));
  }
}
