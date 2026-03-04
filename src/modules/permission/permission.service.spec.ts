import { Test, TestingModule } from '@nestjs/testing';
import { PermissionService } from './permission.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { Permission } from '@prisma/client';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { NotFoundException, ValidationException } from '../../common/exceptions';

const mockUser = { id: 'user-1', firstName: 'Admin', lastName: 'User' };

const mockPermission = {
  id: 'perm-1',
  name: 'posts:create',
  resource: 'posts',
  action: 'create',
  description: 'Allows creating posts',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  deletedAt: null,
  createdBy: 'Admin User',
  updatedBy: 'Admin User',
};

const mockPrisma = {
  permission: {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
};

describe('PermissionService', () => {
  let service: PermissionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PermissionService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<PermissionService>(PermissionService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a permission', async () => {
      mockPrisma.permission.findFirst.mockResolvedValue(null);
      mockPrisma.permission.create.mockResolvedValue(mockPermission);

      const dto: CreatePermissionDto = {
        name: 'posts:create',
        resource: 'posts',
        action: 'create',
      };
      const result = await service.create(dto, mockUser);

      expect(mockPrisma.permission.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'posts:create',
            createdBy: 'Admin User',
          }),
        }),
      );
      expect(result.id).toBe('perm-1');
    });

    it('should throw ValidationException if permission already exists', async () => {
      mockPrisma.permission.findFirst.mockResolvedValue(mockPermission);

      await expect(
        service.create(
          { name: 'posts:create', resource: 'posts', action: 'create' },
          mockUser,
        ),
      ).rejects.toThrow(ValidationException);
    });
  });

  describe('findAll', () => {
    it('should return paginated permissions', async () => {
      mockPrisma.permission.findMany.mockResolvedValue([mockPermission]);
      mockPrisma.permission.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should apply resource filter', async () => {
      mockPrisma.permission.findMany.mockResolvedValue([]);
      mockPrisma.permission.count.mockResolvedValue(0);

      await service.findAll({ resource: 'posts' });

      expect(mockPrisma.permission.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ resource: 'posts' }),
        }),
      );
    });

    it('should apply action filter', async () => {
      mockPrisma.permission.findMany.mockResolvedValue([]);
      mockPrisma.permission.count.mockResolvedValue(0);

      await service.findAll({ action: 'create' });

      expect(mockPrisma.permission.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ action: 'create' }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a permission by id', async () => {
      mockPrisma.permission.findFirst.mockResolvedValue(mockPermission);

      const result = await service.findOne('perm-1');

      expect(result.id).toBe('perm-1');
      expect(result.resource).toBe('posts');
    });

    it('should throw NotFoundException when permission not found', async () => {
      mockPrisma.permission.findFirst.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update and return a permission', async () => {
      mockPrisma.permission.findFirst.mockResolvedValue(mockPermission);
      mockPrisma.permission.update.mockResolvedValue({
        ...mockPermission,
        description: 'Updated',
      });

      const result = await service.update(
        'perm-1',
        { description: 'Updated' },
        mockUser,
      );

      expect(mockPrisma.permission.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'perm-1' },
          data: expect.objectContaining({ updatedBy: 'Admin User' }),
        }),
      );
      expect(result.description).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should soft-delete a permission', async () => {
      mockPrisma.permission.findFirst.mockResolvedValue(mockPermission);
      mockPrisma.permission.update.mockResolvedValue({
        ...mockPermission,
        deletedAt: new Date(),
      });

      await service.remove('perm-1');

      expect(mockPrisma.permission.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ deletedAt: expect.any(Date) }),
        }),
      );
    });

    it('should throw NotFoundException when permission not found', async () => {
      mockPrisma.permission.findFirst.mockResolvedValue(null);

      await expect(service.remove('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
