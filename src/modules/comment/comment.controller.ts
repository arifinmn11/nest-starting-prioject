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
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { QueryCommentDto } from './dto/query-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import {
  ApiPaginatedResponse,
  ApiSingleResponse,
} from '../../common/dto/base-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

// ─── Helper ────────────────────────────────────────────────────────────────────

function toComment(data: any): CommentResponseDto {
  return plainToInstance(CommentResponseDto, data, {
    excludeExtraneousValues: true,
  });
}

@ApiTags('Comments')
@Controller({ path: 'comments', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class CommentController {
  constructor(private readonly commentService: CommentService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('comments:create')
  @ApiOperation({ summary: 'Create a comment (or reply to one)' })
  @ApiSingleResponse(CommentResponseDto, 'Comment created')
  async create(
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: any,
  ): Promise<CommentResponseDto> {
    return toComment(await this.commentService.create(dto, user));
  }

  @Get()
  @Permissions('comments:read')
  @ApiOperation({
    summary: 'Get top-level comments with nested replies',
    description: 'Filter by postId and/or isApproved',
  })
  @ApiPaginatedResponse(CommentResponseDto, 'Paginated comments')
  async findAll(@Query() query: QueryCommentDto) {
    const result = await this.commentService.findAll(query);
    return {
      data: result.data.map(toComment),
      meta: result.meta,
    };
  }

  @Get(':id')
  @Permissions('comments:read')
  @ApiOperation({ summary: 'Get a single comment with its replies' })
  @ApiSingleResponse(CommentResponseDto)
  async findOne(@Param('id') id: string): Promise<CommentResponseDto> {
    return toComment(await this.commentService.findOne(id));
  }

  @Patch(':id')
  @Permissions('comments:update')
  @ApiOperation({ summary: 'Edit a comment content' })
  @ApiSingleResponse(CommentResponseDto)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCommentDto,
    @CurrentUser() user: any,
  ): Promise<CommentResponseDto> {
    return toComment(await this.commentService.update(id, dto, user));
  }

  @Patch(':id/approve')
  @Permissions('comments:update')
  @ApiOperation({ summary: 'Toggle comment approval status' })
  @ApiSingleResponse(CommentResponseDto, 'Approval toggled')
  async approve(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ): Promise<CommentResponseDto> {
    return toComment(await this.commentService.approve(id, user));
  }

  @Delete(':id')
  @Permissions('comments:delete')
  @ApiOperation({ summary: 'Soft delete a comment' })
  @ApiResponse({ status: 200, description: 'Comment deleted' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.commentService.remove(id);
  }
}
