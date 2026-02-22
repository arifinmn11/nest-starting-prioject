import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { NotFoundException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Injectable()
export class PostService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePostDto, user: any) {
    const name = [user.firstName, user.lastName].filter(Boolean).join(' ');

    return this.prisma.post.create({
      data: {
        ...dto,
        authorId: user.id,
        createdBy: name,
        updatedBy: name,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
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

    const where: any = {
      deletedAt: null,
    };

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
        include: {
          author: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy,
      }),
      this.prisma.post.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findFirst({
      where: { id, deletedAt: null },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async update(id: string, dto: UpdatePostDto, user: any) {
    await this.findOne(id);

    const name = [user.firstName, user.lastName].filter(Boolean).join(' ');

    return this.prisma.post.update({
      where: { id },
      data: {
        ...dto,
        updatedBy: name,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async remove(id: string, user: any) {
    await this.findOne(id);

    const name = [user.firstName, user.lastName].filter(Boolean).join(' ');

    return this.prisma.post.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy: name },
    });
  }

  async togglePublish(id: string, user: any) {
    const post = await this.findOne(id);

    const name = [user.firstName, user.lastName].filter(Boolean).join(' ');

    return this.prisma.post.update({
      where: { id },
      data: { published: !post.published, updatedBy: name },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }
}
