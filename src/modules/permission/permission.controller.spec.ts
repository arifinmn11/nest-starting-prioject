import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { PermissionController } from './permission.controller';
import { PermissionService } from './permission.service';
import { PermissionResponseDto } from './dto/permission-response.dto';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { QueryPermissionDto } from './dto/query-permission.dto';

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

const mockPaginatedResult = {
  data: [mockPermission],
  meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
};

const mockPermissionService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('PermissionController', () => {
  let controller: PermissionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PermissionController],
      providers: [
        { provide: PermissionService, useValue: mockPermissionService },
      ],
    })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PermissionController>(PermissionController);
    jest.clearAllMocks();
    mockPermissionService.create.mockResolvedValue(mockPermission);
    mockPermissionService.findAll.mockResolvedValue(mockPaginatedResult);
    mockPermissionService.findOne.mockResolvedValue(mockPermission);
    mockPermissionService.update.mockResolvedValue(mockPermission);
    mockPermissionService.remove.mockResolvedValue(undefined);
  });

  describe('create', () => {
    it('should create a permission and return PermissionResponseDto', async () => {
      const dto: CreatePermissionDto = {
        name: 'posts:create',
        resource: 'posts',
        action: 'create',
      };
      const result = await controller.create(dto, mockUser);

      expect(mockPermissionService.create).toHaveBeenCalledWith(dto, mockUser);
      expect(result).toBeInstanceOf(PermissionResponseDto);
      expect(result.name).toBe('posts:create');
    });

    it('should not expose audit fields', async () => {
      const result = await controller.create(
        { name: 'posts:create', resource: 'posts', action: 'create' },
        mockUser,
      );
      expect((result as any).deletedAt).toBeUndefined();
      expect((result as any).createdBy).toBeUndefined();
      expect((result as any).updatedBy).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return paginated permissions with meta', async () => {
      const result = await controller.findAll({} as QueryPermissionDto);

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.data[0]).toBeInstanceOf(PermissionResponseDto);
    });
  });

  describe('findOne', () => {
    it('should return PermissionResponseDto for valid id', async () => {
      const result = await controller.findOne('perm-1');

      expect(mockPermissionService.findOne).toHaveBeenCalledWith('perm-1');
      expect(result).toBeInstanceOf(PermissionResponseDto);
      expect(result.resource).toBe('posts');
      expect(result.action).toBe('create');
    });
  });

  describe('update', () => {
    it('should update and return PermissionResponseDto', async () => {
      const dto: UpdatePermissionDto = { description: 'Updated description' };
      const result = await controller.update('perm-1', dto, mockUser);

      expect(mockPermissionService.update).toHaveBeenCalledWith(
        'perm-1',
        dto,
        mockUser,
      );
      expect(result).toBeInstanceOf(PermissionResponseDto);
    });
  });

  describe('remove', () => {
    it('should call remove and return void', async () => {
      await expect(controller.remove('perm-1')).resolves.toBeUndefined();
      expect(mockPermissionService.remove).toHaveBeenCalledWith('perm-1');
    });
  });
});
