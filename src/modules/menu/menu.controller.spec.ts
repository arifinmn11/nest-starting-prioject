import { Test, TestingModule } from '@nestjs/testing';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe' };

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
    children: [],
};

const mockMenuService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findAllFlat: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
};

describe('MenuController', () => {
    let controller: MenuController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [MenuController],
            providers: [
                { provide: MenuService, useValue: mockMenuService },
                { provide: Reflector, useValue: { get: jest.fn() } },
                { provide: PrismaService, useValue: {} },
            ],
        })
            .overrideGuard(PermissionsGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<MenuController>(MenuController);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create and return a menu', async () => {
            mockMenuService.create.mockResolvedValue(mockMenu);
            const dto: CreateMenuDto = { name: 'Dashboard', resource: 'dashboard', order: 1, route: '/dashboard' };

            const result = await controller.create(dto, mockUser);

            expect(mockMenuService.create).toHaveBeenCalledWith(dto, mockUser);
            expect(result.id).toBe('menu-1');
        });
    });

    describe('findAll', () => {
        it('should return an array of root menus', async () => {
            mockMenuService.findAll.mockResolvedValue([mockMenu]);

            const result = await controller.findAll();

            expect(mockMenuService.findAll).toHaveBeenCalled();
            expect(result.data).toHaveLength(1);
        });
    });

    describe('findAllFlat', () => {
        it('should return a flat array of menus', async () => {
            mockMenuService.findAllFlat.mockResolvedValue([mockMenu]);

            const result = await controller.findAllFlat();

            expect(mockMenuService.findAllFlat).toHaveBeenCalled();
            expect(result.data).toHaveLength(1);
        });
    });

    describe('findOne', () => {
        it('should return a single menu item', async () => {
            mockMenuService.findOne.mockResolvedValue(mockMenu);

            const result = await controller.findOne('menu-1');

            expect(mockMenuService.findOne).toHaveBeenCalledWith('menu-1');
            expect(result.id).toBe('menu-1');
        });
    });

    describe('update', () => {
        it('should update and return the menu item', async () => {
            mockMenuService.update.mockResolvedValue({ ...mockMenu, name: 'Dash' });
            const dto: UpdateMenuDto = { name: 'Dash' };

            const result = await controller.update('menu-1', dto, mockUser);

            expect(mockMenuService.update).toHaveBeenCalledWith('menu-1', dto, mockUser);
            expect(result.name).toBe('Dash');
        });
    });

    describe('remove', () => {
        it('should soft delete the menu item', async () => {
            mockMenuService.remove.mockResolvedValue(undefined);

            await controller.remove('menu-1');

            expect(mockMenuService.remove).toHaveBeenCalledWith('menu-1');
        });
    });
});
