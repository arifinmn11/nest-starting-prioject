import { Test, TestingModule } from '@nestjs/testing';
import { RoleService } from './role.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import {
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '../../common/exceptions';

const mockUser = { id: 'user-1', firstName: 'Admin', lastName: 'User' };

const mockRole = {
  id: 'role-1',
  name: 'ADMIN',
  description: 'Admin role',
  level: 800,
  parentRoleId: null,
  parentRole: null,
  childRoles: [],
  _count: { users: 2, permissions: 5 },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  deletedAt: null,
  createdBy: null,
  updatedBy: null,
};

const mockPermission = {
  id: 'perm-1',
  name: 'posts:create',
  resource: 'posts',
  action: 'create',
  description: null,
  deletedAt: null,
};

const mockPrisma = {
  role: {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  permission: {
    findMany: jest.fn(),
  },
  rolePermission: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
    findMany: jest.fn(),
  },
};

describe('RoleService', () => {
  let service: RoleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a role', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(null); // no existing
      mockPrisma.role.create.mockResolvedValue(mockRole);

      const dto: CreateRoleDto = { name: 'ADMIN', level: 800 };
      const result = await service.create(dto, mockUser);

      expect(mockPrisma.role.create).toHaveBeenCalled();
      expect(result.name).toBe('ADMIN');
    });

    it('should throw ConflictException if role name already exists', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(mockRole);

      await expect(
        service.create({ name: 'ADMIN', level: 800 }, mockUser),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException if parentRoleId does not exist', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(null) // no duplicate name
        .mockResolvedValueOnce(null); // parent not found

      await expect(
        service.create(
          { name: 'EDITOR', level: 500, parentRoleId: 'nonexistent' },
          mockUser,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return paginated roles', async () => {
      mockPrisma.role.findMany.mockResolvedValue([mockRole]);
      mockPrisma.role.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return a role by id', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(mockRole);

      const result = await service.findOne('role-1');

      expect(result.id).toBe('role-1');
    });

    it('should throw NotFoundException when role not found', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should soft-delete a role with no children', async () => {
      mockPrisma.role.findFirst.mockResolvedValue({
        ...mockRole,
        childRoles: [],
      });
      mockPrisma.role.update.mockResolvedValue({
        ...mockRole,
        deletedAt: new Date(),
      });

      await service.remove('role-1');

      expect(mockPrisma.role.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ deletedAt: expect.any(Date) }),
        }),
      );
    });

    it('should throw BadRequestException if role has child roles', async () => {
      mockPrisma.role.findFirst.mockResolvedValue({
        ...mockRole,
        childRoles: [{ id: 'child-1' }],
      });

      await expect(service.remove('role-1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('assignPermissions', () => {
    it('should assign permissions and return them', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(mockRole);
      mockPrisma.permission.findMany.mockResolvedValue([mockPermission]);
      mockPrisma.rolePermission.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.rolePermission.createMany.mockResolvedValue({ count: 1 });
      mockPrisma.rolePermission.findMany.mockResolvedValue([
        { permission: mockPermission },
      ]);

      const dto: AssignPermissionsDto = { permissionIds: ['perm-1'] };
      const result = await service.assignPermissions('role-1', dto);

      expect(result.roleId).toBe('role-1');
      expect(result.permissions).toHaveLength(1);
    });

    it('should throw NotFoundException if any permission id not found', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(mockRole);
      mockPrisma.permission.findMany.mockResolvedValue([]); // nothing found

      await expect(
        service.assignPermissions('role-1', { permissionIds: ['bad-id'] }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
