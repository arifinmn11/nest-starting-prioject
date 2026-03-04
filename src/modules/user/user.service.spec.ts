import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { AssignRolesDto } from './dto/assign-roles.dto';
import { NotFoundException, ValidationException } from '../../common/exceptions';
import * as PasswordUtil from '../../common/utils/password.util';

const mockUser = {
  id: 'user-1',
  email: 'jane@example.com',
  firstName: 'Jane',
  lastName: 'Smith',
  isActive: true,
  _count: { roles: 1, posts: 0 },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  deletedAt: null,
  password: 'hashed',
  createdBy: 'Jane Smith',
  updatedBy: 'Jane Smith',
};

const mockRole = {
  id: 'role-1',
  name: 'USER',
  description: null,
  level: 100,
  deletedAt: null,
};

const mockPrisma = {
  user: {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  role: {
    findMany: jest.fn(),
  },
  userRole: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
    findMany: jest.fn(),
  },
};

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    jest.clearAllMocks();
    jest
      .spyOn(PasswordUtil.PasswordUtil, 'hash')
      .mockResolvedValue('hashed_password');
  });

  describe('create', () => {
    it('should hash password and create user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue(mockUser);

      const dto: CreateUserDto = {
        email: 'jane@example.com',
        password: 'secret123',
        firstName: 'Jane',
        lastName: 'Smith',
      };
      const result = await service.create(dto, {
        id: 'admin-1',
        firstName: 'Admin',
        lastName: 'User',
      });

      expect(PasswordUtil.PasswordUtil.hash).toHaveBeenCalledWith('secret123');
      expect(mockPrisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ password: 'hashed_password' }),
        }),
      );
      expect((result as any).password).toBeUndefined();
    });

    it('should throw ValidationException if email already exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.create(
          {
            email: 'jane@example.com',
            password: 'password',
            isActive: true,
          },
          mockUser,
        ),
      ).rejects.toThrow(ValidationException);
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const userWithoutPassword = { ...mockUser };
      delete (userWithoutPassword as any).password;
      mockPrisma.user.findMany.mockResolvedValue([userWithoutPassword]);
      mockPrisma.user.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should apply isActive filter', async () => {
      mockPrisma.user.findMany.mockResolvedValue([]);
      mockPrisma.user.count.mockResolvedValue(0);

      await service.findAll({ isActive: false });

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ isActive: false }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return user by id', async () => {
      const userWithoutPassword = { ...mockUser };
      delete (userWithoutPassword as any).password;
      mockPrisma.user.findFirst.mockResolvedValue(userWithoutPassword);

      const result = await service.findOne('user-1');

      expect(result.id).toBe('user-1');
    });

    it('should throw NotFoundException when user not found', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update user and return without password', async () => {
      const safeUser = { ...mockUser };
      delete (safeUser as any).password;
      mockPrisma.user.findFirst.mockResolvedValue(safeUser);
      mockPrisma.user.findUnique?.mockResolvedValue(null);
      mockPrisma.user.update.mockResolvedValue({
        ...safeUser,
        firstName: 'Updated',
      });

      const result = await service.update(
        'user-1',
        { firstName: 'Updated' },
        { id: 'admin', firstName: 'Admin', lastName: 'User' },
      );

      expect(mockPrisma.user.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when user not found on update', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null);

      await expect(service.update('nonexistent', {}, {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should soft-delete user', async () => {
      const safeUser = { ...mockUser };
      delete (safeUser as any).password;
      mockPrisma.user.findFirst.mockResolvedValue(safeUser);
      mockPrisma.user.update.mockResolvedValue({
        ...safeUser,
        deletedAt: new Date(),
      });

      await service.remove('user-1');

      expect(mockPrisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ deletedAt: expect.any(Date) }),
        }),
      );
    });
  });

  describe('assignRoles', () => {
    it('should assign roles and return them', async () => {
      const safeUser = { ...mockUser };
      delete (safeUser as any).password;
      mockPrisma.user.findFirst.mockResolvedValue(safeUser);
      mockPrisma.role.findMany.mockResolvedValue([mockRole]);
      mockPrisma.userRole.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.userRole.createMany.mockResolvedValue({ count: 1 });
      mockPrisma.userRole.findMany.mockResolvedValue([{ role: mockRole }]);

      const dto: AssignRolesDto = { roleIds: ['role-1'] };
      const result = await service.assignRoles('user-1', dto);

      expect(result.userId).toBe('user-1');
      expect(result.roles).toHaveLength(1);
    });

    it('should throw NotFoundException if any role id not found', async () => {
      const safeUser = { ...mockUser };
      delete (safeUser as any).password;
      mockPrisma.user.findFirst.mockResolvedValue(safeUser);
      mockPrisma.role.findMany.mockResolvedValue([]); // none found

      await expect(
        service.assignRoles('user-1', { roleIds: ['bad-id'] }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
