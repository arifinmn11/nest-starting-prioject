import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AssignRolesDto } from './dto/assign-roles.dto';
import { ConflictException, NotFoundException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';
import { PasswordUtil } from '../../common/utils/password.util';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto, userCreated: any) {
    const fullName = `${dto.firstName} ${dto.lastName}`;
    // Check if user already exists
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await PasswordUtil.hash(dto.password);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        ...dto,
        password: hashedPassword,
        createdBy: fullName,
        updatedBy: fullName,
      },
    });

    // Exclude password from response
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

    const where: any = {
      deletedAt: null,
    };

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
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              roles: true,
              posts: true,
            },
          },
        },
        orderBy,
      }),
      this.prisma.user.count({ where }),
    ]);

    return PaginationUtil.buildResult(users, total, page, limit);
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            roles: true,
            posts: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(id: string, dto: UpdateUserDto, userUpdated: any) {
    await this.findOne(id);
    const fullName = `${userUpdated.firstName} ${userUpdated.lastName}`;

    // Check for email conflicts
    if (dto.email) {
      const existing = await this.prisma.user.findFirst({
        where: {
          id: { not: id },
          email: dto.email,
        },
      });

      if (existing) {
        throw new ConflictException('User with this email already exists');
      }
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...dto,
        updatedBy: fullName,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async remove(id: string) {
    await this.findOne(id);

    const user = await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
      select: {
        id: true,
        email: true,
        deletedAt: true,
      },
    });

    return user;
  }

  async assignRoles(id: string, dto: AssignRolesDto) {
    await this.findOne(id);

    // Verify all roles exist
    const roles = await this.prisma.role.findMany({
      where: {
        id: { in: dto.roleIds },
        deletedAt: null,
      },
    });

    if (roles.length !== dto.roleIds.length) {
      throw new NotFoundException('One or more roles not found');
    }

    // Delete existing user roles
    await this.prisma.userRole.deleteMany({
      where: { userId: id },
    });

    // Create new user roles
    const userRoles = dto.roleIds.map((roleId) => ({
      userId: id,
      roleId,
    }));

    await this.prisma.userRole.createMany({
      data: userRoles,
    });

    return this.getRoles(id);
  }

  async getRoles(id: string) {
    await this.findOne(id);

    const userRoles = await this.prisma.userRole.findMany({
      where: { userId: id },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            description: true,
            level: true,
          },
        },
      },
    });

    return {
      userId: id,
      roles: userRoles.map((ur) => ur.role),
    };
  }
}
