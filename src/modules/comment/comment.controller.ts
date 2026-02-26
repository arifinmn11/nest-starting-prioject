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
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { QueryCommentDto } from './dto/query-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import { ApiPaginatedResponse } from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Comments')
@Controller({ path: 'comments', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('comments:create')
  @ApiOperation({ summary: 'Create a comment (or reply to one)' })
  @ApiCreatedResponse({
    type: CommentResponseDto,
    description: 'Comment created',
  })
  async create(
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: any,
  ): Promise<CommentResponseDto> {
    return this.commentService.create(dto, user?.id) as any;
  }

  @Get()
  @Permissions('comments:read')
  @ApiOperation({
    summary: 'Get top-level comments with nested replies',
    description: 'Filter by postId and/or isApproved',
  })
  @ApiPaginatedResponse(CommentResponseDto, 'Paginated comments')
  async findAll(@Query() query: QueryCommentDto) {
    return this.commentService.findAll(query);
  }

  @Get(':id')
  @Permissions('comments:read')
  @ApiOperation({ summary: 'Get a single comment with its replies' })
  @ApiOkResponse({ type: CommentResponseDto })
  async findOne(@Param('id') id: string): Promise<CommentResponseDto> {
    return this.commentService.findOne(id) as any;
  }

  @Patch(':id')
  @Permissions('comments:update')
  @ApiOperation({ summary: 'Edit a comment content' })
  @ApiOkResponse({ type: CommentResponseDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCommentDto,
  ): Promise<CommentResponseDto> {
    return this.commentService.update(id, dto) as any;
  }

  @Patch(':id/approve')
  @Permissions('comments:update')
  @ApiOperation({ summary: 'Toggle comment approval status' })
  @ApiOkResponse({ type: CommentResponseDto, description: 'Approval toggled' })
  async approve(@Param('id') id: string): Promise<CommentResponseDto> {
    return this.commentService.approve(id) as any;
  }

  @Delete(':id')
  @Permissions('comments:delete')
  @ApiOperation({ summary: 'Soft delete a comment' })
  @ApiResponse({ status: 200, description: 'Comment deleted' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.commentService.remove(id);
  }
}
