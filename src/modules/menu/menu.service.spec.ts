import { Test, TestingModule } from '@nestjs/testing';
import { MenuService } from './menu.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { NotFoundException, ValidationException } from '../../common/exceptions';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' };

const mockMenu = {
    id: 'menu-1',
    name: 'Dashboard',
    resource: 'dashboard',
    icon: 'home',
    route: '/dashboard',
    order: 1,
    isActive: true,
    parentId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    createdBy: 'John Doe',
    updatedBy: 'John Doe',
};

const mockPrisma = {
    menu: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
    },
};

describe('MenuService', () => {
    let service: MenuService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                MenuService,
                { provide: PrismaService, useValue: mockPrisma },
            ],
        }).compile();

        service = module.get<MenuService>(MenuService);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a menu', async () => {
            mockPrisma.menu.findUnique.mockResolvedValue(null);
            mockPrisma.menu.create.mockResolvedValue(mockMenu);

            const dto: CreateMenuDto = { name: 'Dashboard', resource: 'dashboard', order: 1, route: '/dashboard' };
            const result = await service.create(dto, mockUser);

            expect(mockPrisma.menu.findUnique).toHaveBeenCalledWith({ where: { resource: 'dashboard' } });
            expect(mockPrisma.menu.create).toHaveBeenCalledWith({
                data: { ...dto, createdBy: 'John Doe', updatedBy: 'John Doe' },
                include: expect.any(Object),
            });
            expect(result).toEqual(mockMenu);
        });

        it('should throw ValidationException if resource exists', async () => {
            mockPrisma.menu.findUnique.mockResolvedValue(mockMenu);
            await expect(service.create({ name: 'Dash', resource: 'dashboard', order: 1, route: '/dashboard' }, mockUser)).rejects.toThrow(ValidationException);
        });

        it('should validate parent and throw NotFoundException if parent not found', async () => {
            mockPrisma.menu.findUnique.mockResolvedValue(null);
            mockPrisma.menu.findFirst.mockResolvedValue(null); // Parent Not Found

            await expect(service.create({ name: 'Sub', resource: 'sub', order: 1, route: '/sub', parentId: 'invalid' }, mockUser)).rejects.toThrow(NotFoundException);
        });

        it('should validate parent and throw ValidationException if depth >= 3', async () => {
            mockPrisma.menu.findUnique.mockResolvedValue(null);

            // parent exists
            mockPrisma.menu.findFirst
                .mockResolvedValueOnce({ id: 'parent-1', parentId: 'parent-0' }) // validateParent -> parent
                .mockResolvedValueOnce({ id: 'parent-1', parentId: 'parent-0' }) // getDepth 1
                .mockResolvedValueOnce({ id: 'parent-0', parentId: 'root' })     // getDepth 2
                .mockResolvedValueOnce({ id: 'root', parentId: null });          // getDepth 3 -> total depth 3

            await expect(service.create({ name: 'Sub', resource: 'sub', order: 1, route: '/sub', parentId: 'parent-1' }, mockUser)).rejects.toThrow(ValidationException);
        });
    });

    describe('findAll', () => {
        it('should return nested menu tree', async () => {
            mockPrisma.menu.findMany.mockResolvedValue([mockMenu]);
            const result = await service.findAll();

            expect(mockPrisma.menu.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: { parentId: null, deletedAt: null } })
            );
            expect(result).toEqual([mockMenu]);
        });
    });

    describe('findAllFlat', () => {
        it('should return flat menu list', async () => {
            mockPrisma.menu.findMany.mockResolvedValue([mockMenu]);
            const result = await service.findAllFlat();

            expect(mockPrisma.menu.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: { deletedAt: null } })
            );
            expect(result).toEqual([mockMenu]);
        });
    });

    describe('findOne', () => {
        it('should return a menu by id', async () => {
            mockPrisma.menu.findFirst.mockResolvedValue(mockMenu);
            const result = await service.findOne('menu-1');

            expect(mockPrisma.menu.findFirst).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: 'menu-1', deletedAt: null } })
            );
            expect(result).toEqual(mockMenu);
        });

        it('should throw NotFoundException if not found', async () => {
            mockPrisma.menu.findFirst.mockResolvedValue(null);
            await expect(service.findOne('invalid')).rejects.toThrow(NotFoundException);
        });
    });

    describe('findByResource', () => {
        it('should return a menu by resource', async () => {
            mockPrisma.menu.findUnique.mockResolvedValue(mockMenu);
            const result = await service.findByResource('dashboard');

            expect(mockPrisma.menu.findUnique).toHaveBeenCalledWith({ where: { resource: 'dashboard' } });
            expect(result).toEqual(mockMenu);
        });
    });

    describe('update', () => {
        it('should update a menu successfully', async () => {
            mockPrisma.menu.findFirst
                .mockResolvedValueOnce(mockMenu); // findOne

            mockPrisma.menu.update.mockResolvedValue({ ...mockMenu, name: 'Dash' });

            const dto: UpdateMenuDto = { name: 'Dash' };
            const result = await service.update('menu-1', dto, mockUser);

            expect(mockPrisma.menu.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'menu-1' },
                    data: { name: 'Dash', updatedBy: 'John Doe' },
                })
            );
            expect(result.name).toBe('Dash');
        });

        it('should throw ValidationException if new resource exists', async () => {
            mockPrisma.menu.findFirst
                .mockResolvedValueOnce(mockMenu) // findOne
                .mockResolvedValueOnce({ id: 'menu-2' }); // conflict check

            await expect(service.update('menu-1', { resource: 'other' }, mockUser)).rejects.toThrow(ValidationException);
        });

        it('should throw ValidationException if parentId equals id', async () => {
            mockPrisma.menu.findFirst.mockResolvedValue(mockMenu); // findOne

            await expect(service.update('menu-1', { parentId: 'menu-1' }, mockUser)).rejects.toThrow(ValidationException);
        });
    });

    describe('remove', () => {
        it('should soft delete a menu', async () => {
            mockPrisma.menu.findFirst.mockResolvedValue(mockMenu);
            mockPrisma.menu.update.mockResolvedValue({ ...mockMenu, deletedAt: new Date() });

            await service.remove('menu-1');

            expect(mockPrisma.menu.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'menu-1' },
                    data: { deletedAt: expect.any(Date) },
                })
            );
        });
    });
});
