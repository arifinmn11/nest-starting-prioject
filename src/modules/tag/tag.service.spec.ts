import { Test, TestingModule } from '@nestjs/testing';
import { TagService } from './tag.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { NotFoundException, ValidationException } from '../../common/exceptions';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' };

const mockTag = {
    id: 'tag-1',
    name: 'NestJS',
    slug: 'nestjs',
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: 'John Doe',
    updatedBy: 'John Doe',
};

const mockPrisma = {
    tag: {
        findFirst: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        findUnique: jest.fn(), // Added findUnique mock
    },
};

describe('TagService', () => {
    let service: TagService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TagService,
                { provide: PrismaService, useValue: mockPrisma },
            ],
        }).compile();

        service = module.get<TagService>(TagService);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a tag', async () => {
            mockPrisma.tag.findFirst.mockResolvedValue(null);
            mockPrisma.tag.create.mockResolvedValue(mockTag);

            const dto: CreateTagDto = { name: 'NestJS' };
            const result = await service.create(dto, mockUser);

            expect(mockPrisma.tag.findFirst).toHaveBeenCalledWith({
                where: { OR: [{ name: dto.name }, { slug: 'nestjs' }] },
            });
            expect(mockPrisma.tag.create).toHaveBeenCalledWith({
                data: { ...dto, slug: 'nestjs', createdBy: 'John Doe', updatedBy: 'John Doe' },
            });
            expect(result).toEqual(mockTag);
        });

        it('should map slug correctly when provided', async () => {
            mockPrisma.tag.findFirst.mockResolvedValue(null);
            mockPrisma.tag.create.mockResolvedValue(mockTag);

            const dto: CreateTagDto = { name: 'NestJS', slug: 'custom-slug' };
            const result = await service.create(dto, mockUser);

            expect(mockPrisma.tag.create).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ slug: 'custom-slug' }) })
            );
        });

        it('should throw ValidationException if slug already exists', async () => {
            mockPrisma.tag.findFirst.mockResolvedValue(mockTag);

            await expect(service.create({ name: 'React' }, mockUser)).rejects.toThrow(ValidationException);
        });
    });

    describe('findAll', () => {
        it('should return paginated tags', async () => {
            mockPrisma.tag.findMany.mockResolvedValue([mockTag]);
            mockPrisma.tag.count.mockResolvedValue(1);

            const result = await service.findAll({ page: 1, limit: 10, search: 'Nest' });

            expect(mockPrisma.tag.findMany).toHaveBeenCalledWith({
                where: {
                    OR: [
                        { name: { contains: 'Nest', mode: 'insensitive' } },
                        { slug: { contains: 'Nest', mode: 'insensitive' } },
                    ],
                },
                skip: 0,
                take: 10,
                orderBy: { name: 'asc' },
            });
            expect(result.data).toEqual([mockTag]);
            expect(result.meta.total).toBe(1);
        });
    });

    describe('findOne', () => {
        it('should return a tag by id', async () => {
            mockPrisma.tag.findFirst.mockResolvedValue(mockTag);
            const result = await service.findOne('tag-1');
            expect(mockPrisma.tag.findFirst).toHaveBeenCalledWith({ where: { id: 'tag-1' } });
            expect(result).toEqual(mockTag);
        });

        it('should throw NotFoundException if tag not found', async () => {
            mockPrisma.tag.findFirst.mockResolvedValue(null);
            await expect(service.findOne('invalid')).rejects.toThrow(NotFoundException);
        });
    });

    describe('update', () => {
        it('should update a tag successfully', async () => {
            mockPrisma.tag.findFirst
                .mockResolvedValueOnce(mockTag) // findOne
                .mockResolvedValueOnce(null);   // conflict check

            mockPrisma.tag.update.mockResolvedValue({ ...mockTag, name: 'Nest' });

            const dto: UpdateTagDto = { name: 'Nest' };
            const result = await service.update('tag-1', dto, mockUser);

            expect(mockPrisma.tag.update).toHaveBeenCalledWith({
                where: { id: 'tag-1' },
                data: { name: 'Nest', slug: 'nest', updatedBy: 'John Doe' },
            });
            expect(result.name).toBe('Nest');
        });

        it('should throw ValidationException if new slug exists', async () => {
            mockPrisma.tag.findFirst
                .mockResolvedValueOnce(mockTag) // findOne check
                .mockResolvedValueOnce({ id: 'tag-2', name: 'Vue' }); // conflict check

            await expect(service.update('tag-1', { name: 'Vue' }, mockUser)).rejects.toThrow(ValidationException);
        });
    });

    describe('remove', () => {
        it('should permanently delete a tag', async () => {
            mockPrisma.tag.findFirst.mockResolvedValue(mockTag);
            mockPrisma.tag.delete.mockResolvedValue(mockTag);

            await service.remove('tag-1');

            expect(mockPrisma.tag.delete).toHaveBeenCalledWith({ where: { id: 'tag-1' } });
        });
    });
});
