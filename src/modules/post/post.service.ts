import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { ConflictException, NotFoundException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';
import { IMAGES_DIR } from '../../common/utils/upload.util';

// ─── Reusable Prisma fragments ─────────────────────────────────────────────────

const AUTHOR_SELECT = {
  select: { id: true, email: true, firstName: true, lastName: true },
} as const;

const POST_INCLUDE = {
  author: AUTHOR_SELECT,
  categories: {
    include: { category: { select: { id: true, name: true, slug: true } } },
  },
  tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
} as const;

// ─── Helpers ───────────────────────────────────────────────────────────────────

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/** Estimate reading time based on average 200 words/minute. */
function calcReadingTime(content: string): number {
  const words = content.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function getFullName(user: {
  firstName?: string | null;
  lastName?: string | null;
}): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ');
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class PostService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  async create(dto: CreatePostDto, user: any) {
    const { categoryIds, tagIds, ...postData } = dto;

    const slug = dto.slug ? toSlug(dto.slug) : toSlug(dto.title);

    // Ensure slug uniqueness
    const existing = await this.prisma.post.findFirst({
      where: { slug, deletedAt: null },
    });
    if (existing)
      throw new ConflictException(`A post with slug "${slug}" already exists`);

    const readingTime = calcReadingTime(dto.content);
    const publishedAt = dto.published
      ? dto.publishedAt
        ? new Date(dto.publishedAt)
        : new Date()
      : dto.publishedAt
        ? new Date(dto.publishedAt)
        : undefined;

    const name = getFullName(user);

    return this.prisma.post.create({
      data: {
        ...postData,
        slug,
        readingTime,
        publishedAt,
        authorId: user.id,
        createdBy: name,
        updatedBy: name,
        categories: categoryIds?.length
          ? { create: categoryIds.map((id) => ({ categoryId: id })) }
          : undefined,
        tags: tagIds?.length
          ? { create: tagIds.map((id) => ({ tagId: id })) }
          : undefined,
      },
      include: POST_INCLUDE,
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
      ['title', 'slug', 'createdAt', 'updatedAt', 'published', 'publishedAt'],
      'createdAt',
    );

    const where: any = { deletedAt: null };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (published !== undefined) where.published = published;
    if (authorId) where.authorId = authorId;

    const [data, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take,
        include: POST_INCLUDE,
        orderBy,
      }),
      this.prisma.post.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findFirst({
      where: { id, deletedAt: null },
      include: POST_INCLUDE,
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async findBySlug(slug: string) {
    const post = await this.prisma.post.findFirst({
      where: { slug, published: true, deletedAt: null },
      include: POST_INCLUDE,
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async update(id: string, dto: UpdatePostDto, user: any) {
    await this.findOne(id);

    const { categoryIds, tagIds, ...postData } = dto;

    let slug: string | undefined;
    if (dto.slug) {
      slug = toSlug(dto.slug);
      const conflict = await this.prisma.post.findFirst({
        where: { slug, deletedAt: null, id: { not: id } },
      });
      if (conflict)
        throw new ConflictException(
          `A post with slug "${slug}" already exists`,
        );
    } else if (dto.title) {
      slug = toSlug(dto.title);
    }

    const readingTime = dto.content ? calcReadingTime(dto.content) : undefined;

    let publishedAt: Date | undefined;
    if (dto.published && dto.publishedAt)
      publishedAt = new Date(dto.publishedAt);
    else if (dto.published) publishedAt = new Date();

    return this.prisma.post.update({
      where: { id },
      data: {
        ...postData,
        ...(slug ? { slug } : {}),
        ...(readingTime ? { readingTime } : {}),
        ...(publishedAt ? { publishedAt } : {}),
        updatedBy: getFullName(user),
        // Sync categories — delete all then recreate
        ...(categoryIds !== undefined
          ? {
              categories: {
                deleteMany: {},
                create: categoryIds.map((cid) => ({ categoryId: cid })),
              },
            }
          : {}),
        // Sync tags
        ...(tagIds !== undefined
          ? {
              tags: {
                deleteMany: {},
                create: tagIds.map((tid) => ({ tagId: tid })),
              },
            }
          : {}),
      },
      include: POST_INCLUDE,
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
    const nowPublished = !post.published;
    return this.prisma.post.update({
      where: { id },
      data: {
        published: nowPublished,
        publishedAt: nowPublished
          ? ((post as any).publishedAt ?? new Date())
          : null,
        updatedBy: getFullName(user),
      },
      include: POST_INCLUDE,
    });
  }

  // ── Upload cover image ────────────────────────────────────────────────────

  async uploadCoverImage(id: string, file: Express.Multer.File, user: any) {
    const post = await this.findOne(id);

    // Delete the previous file from disk if it was a local upload
    const existingUrl: string | null = (post as any).coverImage;
    if (existingUrl) {
      const oldFilename = existingUrl.split('/uploads/images/').pop();
      if (oldFilename) {
        try {
          await unlink(join(IMAGES_DIR, oldFilename));
        } catch {
          // ignore if file already gone
        }
      }
    }

    // Build the public URL: http(s)://host/uploads/images/<uuid>.ext
    const appUrl = this.config.get<string>(
      'APP_URL',
      `http://localhost:${this.config.get<number>('app.port', 3000)}`,
    );
    const coverImage = `${appUrl}/uploads/images/${file.filename}`;

    return this.prisma.post.update({
      where: { id },
      data: { coverImage, updatedBy: getFullName(user) },
      include: POST_INCLUDE,
    });
  }
}
