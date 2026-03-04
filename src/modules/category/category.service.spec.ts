import { Test, TestingModule } from '@nestjs/testing';
import { CategoryService } from './category.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ValidationException, NotFoundException } from '../../common/exceptions';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' };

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

const mockPrisma = {
    category: {
        findFirst: jest.fn(),
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

describe('CategoryService', () => {
    let service: CategoryService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CategoryService,
                { provide: PrismaService, useValue: mockPrisma },
            ],
        }).compile();

        service = module.get<CategoryService>(CategoryService);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a category', async () => {
            mockPrisma.category.findFirst.mockResolvedValue(null);
            mockPrisma.category.create.mockResolvedValue(mockCategory);

            const dto: CreateCategoryDto = { name: 'Technology', description: 'Tech news' };
            const result = await service.create(dto, mockUser);

            expect(mockPrisma.category.findFirst).toHaveBeenCalledWith({
                where: { OR: [{ name: dto.name }, { slug: 'technology' }], deletedAt: null },
            });
            expect(mockPrisma.category.create).toHaveBeenCalledWith({
                data: { ...dto, slug: 'technology', createdBy: 'John Doe', updatedBy: 'John Doe' },
            });
            expect(result).toEqual(mockCategory);
        });

        it('should create a category with provided slug', async () => {
            mockPrisma.category.findFirst.mockResolvedValue(null);
            mockPrisma.category.create.mockResolvedValue(mockCategory);

            const dto: CreateCategoryDto = { name: 'Technology', slug: 'custom-slug', description: 'Tech news' };
            const result = await service.create(dto, mockUser);

            expect(mockPrisma.category.create).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ slug: 'custom-slug' }) })
            );
        });

        it('should throw ValidationException if name or slug exists', async () => {
            mockPrisma.category.findFirst.mockResolvedValue(mockCategory);

            await expect(service.create({ name: 'Technology' }, mockUser)).rejects.toThrow(ValidationException);
        });
    });

    describe('findAll', () => {
        it('should return paginated categories', async () => {
            mockPrisma.category.findMany.mockResolvedValue([mockCategory]);
            mockPrisma.category.count.mockResolvedValue(1);

            const result = await service.findAll({ page: 1, limit: 10, search: 'Tech' });

            expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
                where: {
                    deletedAt: null,
                    OR: [
                        { name: { contains: 'Tech', mode: 'insensitive' } },
                        { slug: { contains: 'Tech', mode: 'insensitive' } },
                    ],
                },
                skip: 0,
                take: 10,
                orderBy: { name: 'desc' },
            });
            expect(result.data).toEqual([mockCategory]);
            expect(result.meta.total).toBe(1);
        });
    });

    describe('findOne', () => {
        it('should return a category by id', async () => {
            mockPrisma.category.findFirst.mockResolvedValue(mockCategory);

            const result = await service.findOne('cat-1');
            expect(mockPrisma.category.findFirst).toHaveBeenCalledWith({
                where: { id: 'cat-1', deletedAt: null },
            });
            expect(result).toEqual(mockCategory);
        });

        it('should throw NotFoundException if category not found', async () => {
            mockPrisma.category.findFirst.mockResolvedValue(null);

            await expect(service.findOne('cat-1')).rejects.toThrow(NotFoundException);
        });
    });

    describe('update', () => {
        it('should update a category successfully', async () => {
            mockPrisma.category.findFirst
                .mockResolvedValueOnce(mockCategory)  // findOne
                .mockResolvedValueOnce(null);         // conflict check

            mockPrisma.category.update.mockResolvedValue({ ...mockCategory, name: 'Tech Updated' });

            const dto: UpdateCategoryDto = { name: 'Tech Updated' };
            const result = await service.update('cat-1', dto, mockUser);

            expect(mockPrisma.category.update).toHaveBeenCalledWith({
                where: { id: 'cat-1' },
                data: { name: 'Tech Updated', slug: 'tech-updated', updatedBy: 'John Doe' },
            });
            expect(result.name).toBe('Tech Updated');
        });

        it('should throw ValidationException if new name/slug exists', async () => {
            mockPrisma.category.findFirst
                .mockResolvedValueOnce(mockCategory)  // findOne
                .mockResolvedValueOnce({ id: 'cat-2', name: 'Tech Updated' }); // conflict check

            await expect(service.update('cat-1', { name: 'Tech Updated' }, mockUser)).rejects.toThrow(ValidationException);
        });
    });

    describe('remove', () => {
        it('should soft delete a category', async () => {
            mockPrisma.category.findFirst.mockResolvedValue(mockCategory);
            mockPrisma.category.update.mockResolvedValue({ ...mockCategory, deletedAt: new Date() });

            await service.remove('cat-1');

            expect(mockPrisma.category.update).toHaveBeenCalledWith({
                where: { id: 'cat-1' },
                data: { deletedAt: expect.any(Date) },
            });
        });
    });
});
