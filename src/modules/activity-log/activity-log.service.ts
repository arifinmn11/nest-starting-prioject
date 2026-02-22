import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { QueryActivityLogDto } from './dto/query-activity-log.dto';
import { NotFoundException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

// ─── Reusable Prisma fragments ─────────────────────────────────────────────────

const USER_SELECT = {
  select: {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
  },
} as const;

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class ActivityLogService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryActivityLogDto) {
    const {
      page = 1,
      limit = 10,
      search,
      userId,
      action,
      entity,
      entityId,
      startDate,
      endDate,
      sortBy,
      sortOrder = 'desc',
    } = query;

    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['action', 'entity', 'createdAt'],
      'createdAt',
    );

    const where: any = {};

    if (search) {
      where.OR = [
        { action: { contains: search, mode: 'insensitive' } },
        { entity: { contains: search, mode: 'insensitive' } },
        { entityId: { contains: search, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (entity) where.entity = entity;
    if (entityId) where.entityId = entityId;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.activityLog.findMany({
        where,
        skip,
        take,
        include: { user: USER_SELECT },
        orderBy,
      }),
      this.prisma.activityLog.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const activityLog = await this.prisma.activityLog.findUnique({
      where: { id },
      include: { user: USER_SELECT },
    });

    if (!activityLog) {
      throw new NotFoundException('Activity log not found');
    }

    return activityLog;
  }
}
