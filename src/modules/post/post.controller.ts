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
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { PostResponseDto } from './dto/post-response.dto';
import {
  PaginatedResponseDto,
  PaginationMetaDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

const PostPaginatedDto = PaginatedResponseDto(PostResponseDto);

@ApiTags('Posts')
@Controller({ path: 'posts', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('posts:create')
  @ApiOperation({ summary: 'Create a new post' })
  @ApiCreatedResponse({
    description: 'Post successfully created',
    type: PostResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async create(
    @Body() dto: CreatePostDto,
    @CurrentUser() user: any,
  ): Promise<PostResponseDto> {
    const post = await this.postService.create(dto, user);
    return plainToInstance(PostResponseDto, post, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @Permissions('posts:read')
  @ApiOperation({ summary: 'Get all posts with pagination' })
  @ApiOkResponse({
    description: 'Paginated list of posts',
    type: PostPaginatedDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryPostDto) {
    const result = await this.postService.findAll(query);
    return {
      data: plainToInstance(PostResponseDto, result.data, {
        excludeExtraneousValues: true,
      }),
      meta: result.meta satisfies PaginationMetaDto,
    };
  }

  @Get(':id')
  @Permissions('posts:read')
  @ApiOperation({ summary: 'Get a post by ID' })
  @ApiOkResponse({
    description: 'Post details',
    type: PostResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async findOne(@Param('id') id: string): Promise<PostResponseDto> {
    const post = await this.postService.findOne(id);
    return plainToInstance(PostResponseDto, post, {
      excludeExtraneousValues: true,
    });
  }

  @Patch(':id')
  @Permissions('posts:update')
  @ApiOperation({ summary: 'Update a post' })
  @ApiOkResponse({
    description: 'Post successfully updated',
    type: PostResponseDto,
  })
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
    const post = await this.postService.update(id, dto, user);
    return plainToInstance(PostResponseDto, post, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @Permissions('posts:delete')
  @ApiOperation({ summary: 'Soft delete a post' })
  @ApiOkResponse({ description: 'Post successfully deleted' })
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

  @Patch(':id/publish')
  @Permissions('posts:update')
  @ApiOperation({ summary: 'Toggle post publish status' })
  @ApiOkResponse({
    description: 'Post publish status successfully toggled',
    type: PostResponseDto,
  })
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
    const post = await this.postService.togglePublish(id, user);
    return plainToInstance(PostResponseDto, post, {
      excludeExtraneousValues: true,
    });
  }
}
