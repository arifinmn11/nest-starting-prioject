import { Test, TestingModule } from '@nestjs/testing';
import { TagController } from './tag.controller';
import { TagService } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe' };

const mockTag = {
    id: 'tag-1',
    name: 'NestJS',
    slug: 'nestjs',
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: 'John Doe',
    updatedBy: 'John Doe',
};

const mockTagService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
};

describe('TagController', () => {
    let controller: TagController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [TagController],
            providers: [
                { provide: TagService, useValue: mockTagService },
                { provide: Reflector, useValue: { get: jest.fn() } },
                { provide: PrismaService, useValue: {} },
            ],
        })
            .overrideGuard(PermissionsGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<TagController>(TagController);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create and return a tag', async () => {
            mockTagService.create.mockResolvedValue(mockTag);
            const dto: CreateTagDto = { name: 'NestJS' };

            const result = await controller.create(dto, mockUser);

            expect(mockTagService.create).toHaveBeenCalledWith(dto, mockUser);
            expect(result.id).toBe('tag-1');
        });
    });

    describe('findAll', () => {
        it('should return paginated tags', async () => {
            mockTagService.findAll.mockResolvedValue({
                data: [mockTag],
                meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
            });

            const result = await controller.findAll({ page: 1, limit: 10 });

            expect(mockTagService.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 });
            expect(result.data).toHaveLength(1);
        });
    });

    describe('findOne', () => {
        it('should return a single tag', async () => {
            mockTagService.findOne.mockResolvedValue(mockTag);

            const result = await controller.findOne('tag-1');

            expect(mockTagService.findOne).toHaveBeenCalledWith('tag-1');
            expect(result.id).toBe('tag-1');
        });
    });

    describe('update', () => {
        it('should update and return the tag', async () => {
            mockTagService.update.mockResolvedValue({ ...mockTag, name: 'Updated' });
            const dto: UpdateTagDto = { name: 'Updated' };

            const result = await controller.update('tag-1', dto, mockUser);

            expect(mockTagService.update).toHaveBeenCalledWith('tag-1', dto, mockUser);
            expect(result.name).toBe('Updated');
        });
    });

    describe('remove', () => {
        it('should delete the tag', async () => {
            mockTagService.remove.mockResolvedValue(undefined);

            await controller.remove('tag-1');

            expect(mockTagService.remove).toHaveBeenCalledWith('tag-1');
        });
    });
});
