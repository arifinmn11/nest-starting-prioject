import { Test, TestingModule } from '@nestjs/testing';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe' };

const mockCategory = {
    id: 'cat-1',
    name: 'Technology',
    slug: 'technology',
    description: 'Tech news',
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    createdBy: 'John Doe',
    updatedBy: 'John Doe',
};

const mockCategoryService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
};

describe('CategoryController', () => {
    let controller: CategoryController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [CategoryController],
            providers: [
                { provide: CategoryService, useValue: mockCategoryService },
                { provide: Reflector, useValue: { get: jest.fn() } },
                { provide: PrismaService, useValue: {} },
            ],
        })
            .overrideGuard(PermissionsGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<CategoryController>(CategoryController);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create and return a category response', async () => {
            mockCategoryService.create.mockResolvedValue(mockCategory);
            const dto: CreateCategoryDto = { name: 'Technology' };

            const result = await controller.create(dto, mockUser);

            expect(mockCategoryService.create).toHaveBeenCalledWith(dto, mockUser);
            expect(result.id).toBe('cat-1');
            expect(result.name).toBe('Technology');
        });
    });

    describe('findAll', () => {
        it('should return paginated categories', async () => {
            mockCategoryService.findAll.mockResolvedValue({
                data: [mockCategory],
                meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
            });

            const result = await controller.findAll({ page: 1, limit: 10 });

            expect(mockCategoryService.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 });
            expect(result.data).toHaveLength(1);
            expect(result.meta.total).toBe(1);
        });
    });

    describe('findOne', () => {
        it('should return a single category', async () => {
            mockCategoryService.findOne.mockResolvedValue(mockCategory);

            const result = await controller.findOne('cat-1');

            expect(mockCategoryService.findOne).toHaveBeenCalledWith('cat-1');
            expect(result.id).toBe('cat-1');
        });
    });

    describe('update', () => {
        it('should update and return the category', async () => {
            mockCategoryService.update.mockResolvedValue({ ...mockCategory, name: 'Tech New' });
            const dto: UpdateCategoryDto = { name: 'Tech New' };

            const result = await controller.update('cat-1', dto, mockUser);

            expect(mockCategoryService.update).toHaveBeenCalledWith('cat-1', dto, mockUser);
            expect(result.name).toBe('Tech New');
        });
    });

    describe('remove', () => {
        it('should soft delete the category', async () => {
            mockCategoryService.remove.mockResolvedValue(undefined);

            await controller.remove('cat-1');

            expect(mockCategoryService.remove).toHaveBeenCalledWith('cat-1');
        });
    });
});
