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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Posts')
@Controller({ path: 'posts', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post()
  @Permissions('posts:create')
  @ApiOperation({ summary: 'Create a new post' })
  @ApiResponse({ status: 200, description: 'Post successfully created' })
  create(@Body() dto: CreatePostDto, @CurrentUser() user: any) {
    return this.postService.create(dto, user);
  }

  @Get()
  @Permissions('posts:read')
  @ApiOperation({ summary: 'Get all posts with pagination' })
  @ApiResponse({ status: 200, description: 'List of posts' })
  findAll(@Query() query: QueryPostDto) {
    return this.postService.findAll(query);
  }

  @Get(':id')
  @Permissions('posts:read')
  @ApiOperation({ summary: 'Get a post by ID' })
  @ApiResponse({ status: 200, description: 'Post details' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  findOne(@Param('id') id: string) {
    return this.postService.findOne(id);
  }

  @Patch(':id')
  @Permissions('posts:update')
  @ApiOperation({ summary: 'Update a post' })
  @ApiResponse({ status: 200, description: 'Post successfully updated' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @CurrentUser() user: any,
  ) {
    return this.postService.update(id, dto, user);
  }

  @Delete(':id')
  @Permissions('posts:delete')
  @ApiOperation({ summary: 'Soft delete a post' })
  @ApiResponse({ status: 200, description: 'Post successfully deleted' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.postService.remove(id, user);
  }

  @Patch(':id/publish')
  @Permissions('posts:update')
  @ApiOperation({ summary: 'Toggle post publish status' })
  @ApiResponse({
    status: 200,
    description: 'Post publish status successfully toggled',
  })
  @ApiResponse({ status: 404, description: 'Post not found' })
  togglePublish(@Param('id') id: string, @CurrentUser() user: any) {
    return this.postService.togglePublish(id, user);
  }
}
