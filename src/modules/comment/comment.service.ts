import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { QueryCommentDto } from './dto/query-comment.dto';
import { NotFoundException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

// ─── Reusable Prisma fragment ──────────────────────────────────────────────────

const USER_SELECT = {
  select: { id: true, email: true, firstName: true, lastName: true },
} as const;

const REPLIES_INCLUDE = {
  include: {
    user: USER_SELECT,
    replies: {
      where: { deletedAt: null },
      include: { user: USER_SELECT },
    },
  },
  where: { deletedAt: null },
  orderBy: { createdAt: 'asc' as const },
};

function getFullName(user: any): string | null {
  if (!user) return null;
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return name || user.email || null;
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class CommentService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateCommentDto, user?: any) {
    const creatorName = getFullName(user);
    // Verify the post exists
    const post = await this.prisma.post.findFirst({
      where: { id: dto.postId, deletedAt: null },
    });
    if (!post) throw new NotFoundException('Post not found');

    if (dto.parentId) {
      const parent = await this.prisma.comment.findFirst({
        where: { id: dto.parentId, postId: dto.postId, deletedAt: null },
      });
      if (!parent) throw new NotFoundException('Parent comment not found');
    }

    return this.prisma.comment.create({
      data: {
        ...dto,
        userId: user?.id ?? null,
        createdBy: creatorName,
        updatedBy: creatorName,
      },
      include: { user: USER_SELECT },
    });
  }

  async findAll(query: QueryCommentDto) {
    const {
      page = 1,
      limit = 20,
      postId,
      isApproved,
      sortBy,
      sortOrder = 'asc',
    } = query;
    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['createdAt'],
      'createdAt',
    );

    const where: any = { deletedAt: null, parentId: null }; // top-level only
    if (postId) where.postId = postId;
    if (isApproved !== undefined) where.isApproved = isApproved;

    const [data, total] = await Promise.all([
      this.prisma.comment.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          user: USER_SELECT,
          replies: REPLIES_INCLUDE,
        },
      }),
      this.prisma.comment.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const comment = await this.prisma.comment.findFirst({
      where: { id, deletedAt: null },
      include: { user: USER_SELECT, replies: REPLIES_INCLUDE },
    });
    if (!comment) throw new NotFoundException('Comment not found');
    return comment;
  }

  async update(id: string, dto: UpdateCommentDto, user?: any) {
    await this.findOne(id);
    const updaterName = getFullName(user);
    return this.prisma.comment.update({
      where: { id },
      data: { ...dto, updatedBy: updaterName },
      include: { user: USER_SELECT },
    });
  }

  async approve(id: string, user?: any) {
    const comment = await this.findOne(id);
    const updaterName = getFullName(user);
    return this.prisma.comment.update({
      where: { id },
      data: { isApproved: !comment.isApproved, updatedBy: updaterName },
      include: { user: USER_SELECT },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.comment.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
