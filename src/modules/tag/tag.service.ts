import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { QueryTagDto } from './dto/query-tag.dto';
import { ConflictException, NotFoundException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

// ─── Helper ────────────────────────────────────────────────────────────────────

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class TagService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTagDto) {
    const slug = dto.slug ? toSlug(dto.slug) : toSlug(dto.name);

    const existing = await this.prisma.tag.findFirst({
      where: { OR: [{ name: dto.name }, { slug }] },
    });
    if (existing)
      throw new ConflictException('Tag name or slug already exists');

    return this.prisma.tag.create({ data: { ...dto, slug } });
  }

  async findAll(query: QueryTagDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder = 'asc' } = query;
    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['name', 'createdAt'],
      'name',
    );

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.tag.findMany({ where, skip, take, orderBy }),
      this.prisma.tag.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const tag = await this.prisma.tag.findFirst({ where: { id } });
    if (!tag) throw new NotFoundException('Tag not found');
    return tag;
  }

  async update(id: string, dto: UpdateTagDto) {
    await this.findOne(id);
    const slug = dto.slug
      ? toSlug(dto.slug)
      : dto.name
        ? toSlug(dto.name)
        : undefined;

    if (dto.name || slug) {
      const conflict = await this.prisma.tag.findFirst({
        where: {
          OR: [
            ...(dto.name ? [{ name: dto.name }] : []),
            ...(slug ? [{ slug }] : []),
          ],
          id: { not: id },
        },
      });
      if (conflict)
        throw new ConflictException('Tag name or slug already exists');
    }

    return this.prisma.tag.update({
      where: { id },
      data: { ...dto, ...(slug ? { slug } : {}) },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.tag.delete({ where: { id } });
  }
}
