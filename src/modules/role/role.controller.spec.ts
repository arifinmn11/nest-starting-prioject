import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RoleController } from './role.controller';
import { RoleService } from './role.service';
import {
  RoleResponseDto,
  RolePermissionsResponseDto,
} from './dto/role-response.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRoleDto } from './dto/query-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';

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
  createdBy: 'Admin User',
  updatedBy: 'Admin User',
};

const mockPaginatedResult = {
  data: [mockRole],
  meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
};

const mockPermission = {
  id: 'perm-1',
  name: 'posts:create',
  resource: 'posts',
  action: 'create',
  description: null,
  deletedAt: null,
  createdBy: null,
  updatedBy: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockRoleService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  assignPermissions: jest.fn(),
  getPermissions: jest.fn(),
};

describe('RoleController', () => {
  let controller: RoleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoleController],
      providers: [{ provide: RoleService, useValue: mockRoleService }],
    })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<RoleController>(RoleController);
    jest.clearAllMocks();
    mockRoleService.create.mockResolvedValue(mockRole);
    mockRoleService.findAll.mockResolvedValue(mockPaginatedResult);
    mockRoleService.findOne.mockResolvedValue(mockRole);
    mockRoleService.update.mockResolvedValue(mockRole);
    mockRoleService.remove.mockResolvedValue(undefined);
    mockRoleService.assignPermissions.mockResolvedValue({
      roleId: 'role-1',
      permissions: [mockPermission],
    });
    mockRoleService.getPermissions.mockResolvedValue({
      roleId: 'role-1',
      permissions: [mockPermission],
    });
  });

  describe('create', () => {
    it('should create a role and return RoleResponseDto', async () => {
      const dto: CreateRoleDto = { name: 'ADMIN', level: 800 };
      const result = await controller.create(dto, mockUser);

      expect(mockRoleService.create).toHaveBeenCalledWith(dto, mockUser);
      expect(result).toBeInstanceOf(RoleResponseDto);
      expect(result.name).toBe('ADMIN');
    });

    it('should not expose internal audit fields', async () => {
      const result = await controller.create(
        { name: 'ADMIN', level: 800 },
        mockUser,
      );

      expect((result as any).deletedAt).toBeUndefined();
      expect((result as any).createdBy).toBeUndefined();
      expect((result as any).updatedBy).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return paginated role list with meta', async () => {
      const result = await controller.findAll({} as QueryRoleDto);

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.data[0]).toBeInstanceOf(RoleResponseDto);
    });
  });

  describe('findOne', () => {
    it('should return RoleResponseDto for valid id', async () => {
      const result = await controller.findOne('role-1');

      expect(mockRoleService.findOne).toHaveBeenCalledWith('role-1');
      expect(result).toBeInstanceOf(RoleResponseDto);
      expect(result.id).toBe('role-1');
    });
  });

  describe('update', () => {
    it('should update and return RoleResponseDto', async () => {
      const dto: UpdateRoleDto = { description: 'Updated' };
      const result = await controller.update('role-1', dto, mockUser);

      expect(mockRoleService.update).toHaveBeenCalledWith(
        'role-1',
        dto,
        mockUser,
      );
      expect(result).toBeInstanceOf(RoleResponseDto);
    });
  });

  describe('remove', () => {
    it('should call remove and return void', async () => {
      await expect(controller.remove('role-1')).resolves.toBeUndefined();
      expect(mockRoleService.remove).toHaveBeenCalledWith('role-1');
    });
  });

  describe('assignPermissions', () => {
    it('should assign permissions and return RolePermissionsResponseDto', async () => {
      const dto: AssignPermissionsDto = { permissionIds: ['perm-1'] };
      const result = await controller.assignPermissions('role-1', dto);

      expect(mockRoleService.assignPermissions).toHaveBeenCalledWith(
        'role-1',
        dto,
      );
      expect(result.roleId).toBe('role-1');
      expect(result.permissions).toHaveLength(1);
      expect(result.permissions[0].name).toBe('posts:create');
    });

    it('should strip audit fields from permissions list', async () => {
      const result = await controller.assignPermissions('role-1', {
        permissionIds: ['perm-1'],
      });
      expect((result.permissions[0] as any).deletedAt).toBeUndefined();
    });
  });

  describe('getPermissions', () => {
    it('should return permissions for a role', async () => {
      const result = await controller.getPermissions('role-1');

      expect(result.roleId).toBe('role-1');
      expect(result.permissions[0].resource).toBe('posts');
    });
  });
});
