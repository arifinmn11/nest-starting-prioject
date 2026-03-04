import { Test, TestingModule } from '@nestjs/testing';
import { UploadController } from './upload.controller';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('UploadController', () => {
    let controller: UploadController;
    let mockConfigService: any;

    beforeEach(async () => {
        mockConfigService = {
            get: jest.fn().mockImplementation((key, defaultValue) => {
                if (key === 'APP_URL') return 'http://localhost:3000';
                if (key === 'app.port') return 3000;
                return defaultValue;
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [UploadController],
            providers: [
                { provide: ConfigService, useValue: mockConfigService },
                { provide: Reflector, useValue: { get: jest.fn() } },
                { provide: PrismaService, useValue: {} },
            ],
        })
            .overrideGuard(PermissionsGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<UploadController>(UploadController);
    });

    describe('uploadImage', () => {
        it('should return the correct url format', () => {
            const mockFile = {
                filename: 'test-image.jpg',
            } as Express.Multer.File;

            const result = controller.uploadImage(mockFile);

            expect(result.success).toBe(true);
            expect(result.message).toBe('Image uploaded successfully');
            expect(result.data.url).toBe('http://localhost:3000/uploads/images/test-image.jpg');
        });
    });
});
