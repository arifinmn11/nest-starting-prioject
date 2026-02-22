import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { NotFoundException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

// ─── Reusable Prisma fragments ─────────────────────────────────────────────────

const AUTHOR_SELECT = {
  select: {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
  },
} as const;

// ─── Helper ────────────────────────────────────────────────────────────────────

function getFullName(user: { firstName?: string; lastName?: string }): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ');
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class PostService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePostDto, user: any) {
    const name = getFullName(user);

    return this.prisma.post.create({
      data: {
        ...dto,
        authorId: user.id,
        createdBy: name,
        updatedBy: name,
      },
      include: { author: AUTHOR_SELECT },
    });
  }

  async findAll(query: QueryPostDto) {
    const {
      page = 1,
      limit = 10,
      search,
      published,
      authorId,
      sortBy,
      sortOrder = 'desc',
    } = query;

    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['title', 'createdAt', 'updatedAt', 'published'],
      'createdAt',
    );

    const where: any = { deletedAt: null };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (published !== undefined) {
      where.published = published;
    }

    if (authorId) {
      where.authorId = authorId;
    }

    const [data, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take,
        include: { author: AUTHOR_SELECT },
        orderBy,
      }),
      this.prisma.post.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findFirst({
      where: { id, deletedAt: null },
      include: { author: AUTHOR_SELECT },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async update(id: string, dto: UpdatePostDto, user: any) {
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: { ...dto, updatedBy: getFullName(user) },
      include: { author: AUTHOR_SELECT },
    });
  }

  async remove(id: string, user: any) {
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy: getFullName(user) },
    });
  }

  async togglePublish(id: string, user: any) {
    const post = await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: { published: !post.published, updatedBy: getFullName(user) },
      include: { author: AUTHOR_SELECT },
    });
  }
}
