import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AssignRolesDto } from './dto/assign-roles.dto';
import { ConflictException, NotFoundException, ValidationException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';
import { PasswordUtil } from '../../common/utils/password.util';

// ─── Reusable Prisma fragments ─────────────────────────────────────────────────

const USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

const USER_WITH_COUNT_SELECT = {
  ...USER_SELECT,
  _count: {
    select: {
      roles: true,
      posts: true,
    },
  },
} as const;

const ROLE_REF_SELECT = {
  select: {
    id: true,
    name: true,
    description: true,
    level: true,
  },
} as const;

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateUserDto, _requestingUser: any) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
        errors: [{ field: 'email', message: 'User with this email already exists', code: 'VALIDATION_ERROR' }]
      });
    }

    const fullName = `${dto.firstName} ${dto.lastName}`;
    const hashedPassword = await PasswordUtil.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        ...dto,
        password: hashedPassword,
        createdBy: fullName,
        updatedBy: fullName,
      },
    });

    const { password, ...result } = user;
    return result;
  }

  async findAll(query: QueryUserDto) {
    const {
      page = 1,
      limit = 10,
      search,
      isActive,
      sortBy,
      sortOrder = 'desc',
    } = query;

    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['email', 'firstName', 'lastName', 'createdAt', 'updatedAt'],
      'createdAt',
    );

    const where: any = { deletedAt: null };

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        select: USER_WITH_COUNT_SELECT,
        orderBy,
      }),
      this.prisma.user.count({ where }),
    ]);

    return PaginationUtil.buildResult(users, total, page, limit);
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: USER_WITH_COUNT_SELECT,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(id: string, dto: UpdateUserDto, requestingUser: any) {
    await this.findOne(id);

    if (dto.email) {
      const conflict = await this.prisma.user.findFirst({
        where: { id: { not: id }, email: dto.email },
      });
      if (conflict) {
        throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
          errors: [{ field: 'email', message: 'User with this email already exists', code: 'VALIDATION_ERROR' }]
        });
      }
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        ...dto,
        updatedBy: requestingUser ? `${requestingUser.firstName} ${requestingUser.lastName}` : null,
      },
      select: USER_SELECT,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
      select: { id: true, email: true, deletedAt: true },
    });
  }

  async assignRoles(id: string, dto: AssignRolesDto) {
    await this.findOne(id);

    const roles = await this.prisma.role.findMany({
      where: { id: { in: dto.roleIds }, deletedAt: null },
    });

    if (roles.length !== dto.roleIds.length) {
      throw new NotFoundException('One or more roles not found');
    }

    await this.prisma.userRole.deleteMany({ where: { userId: id } });
    await this.prisma.userRole.createMany({
      data: dto.roleIds.map((roleId) => ({ userId: id, roleId })),
    });

    return this.getRoles(id);
  }

  async getRoles(id: string) {
    await this.findOne(id);

    const userRoles = await this.prisma.userRole.findMany({
      where: { userId: id },
      include: { role: ROLE_REF_SELECT },
    });

    return {
      userId: id,
      roles: userRoles.map((ur) => ur.role),
    };
  }
}
