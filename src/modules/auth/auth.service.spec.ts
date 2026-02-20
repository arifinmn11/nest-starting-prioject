import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { getQueueToken } from '@nestjs/bullmq';
import {
  ConflictException,
  UnauthorizedException,
} from '../../common/exceptions';
import * as PasswordUtil from '../../common/utils/password.util';

const mockUser = {
  id: 'user-1',
  email: 'john@example.com',
  firstName: 'John',
  lastName: 'Doe',
  password: 'hashed_password',
  isActive: true,
  deletedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockRefreshToken = {
  id: 'rt-1',
  token: 'refresh.token',
  userId: 'user-1',
  isRevoked: false,
  expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 days
  user: mockUser,
};

const mockPrisma = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
  },
  role: {
    findUnique: jest.fn(),
  },
  userRole: {
    create: jest.fn(),
  },
  refreshToken: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
};

const mockJwtService = {
  signAsync: jest.fn().mockResolvedValue('signed.jwt.token'),
};

const mockConfigService = {
  get: jest.fn().mockReturnValue('test-secret'),
};

const mockQueue = {
  add: jest.fn().mockResolvedValue(undefined),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: getQueueToken('activity-log'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
    mockJwtService.signAsync.mockResolvedValue('signed.jwt.token');
    mockPrisma.refreshToken.create.mockResolvedValue({
      id: 'rt-1',
      token: 'signed.jwt.token',
    });
  });

  describe('register', () => {
    it('should hash password, create user, and return tokens', async () => {
      jest
        .spyOn(PasswordUtil.PasswordUtil, 'hash')
        .mockResolvedValue('hashed_password');
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue(mockUser);
      mockPrisma.role.findUnique.mockResolvedValue(null); // no default role
      mockPrisma.refreshToken.create.mockResolvedValue({ id: 'rt-1' });

      const result = await service.register({
        email: 'john@example.com',
        password: 'secret123',
        firstName: 'John',
        lastName: 'Doe',
      });

      expect(PasswordUtil.PasswordUtil.hash).toHaveBeenCalledWith('secret123');
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.user.email).toBe('john@example.com');
      expect((result.user as any).password).toBeUndefined();
    });

    it('should throw ConflictException if email already taken', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.register({ email: 'john@example.com', password: 'secret123' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should validate credentials and return tokens', async () => {
      jest.spyOn(PasswordUtil.PasswordUtil, 'compare').mockResolvedValue(true);
      mockPrisma.user.findFirst.mockResolvedValue(mockUser);

      const result = await service.login({
        email: 'john@example.com',
        password: 'secret123',
      });

      expect(PasswordUtil.PasswordUtil.compare).toHaveBeenCalledWith(
        'secret123',
        'hashed_password',
      );
      expect(result.accessToken).toBeDefined();
      expect(result.user.id).toBe('user-1');
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null);

      await expect(
        service.login({ email: 'unknown@example.com', password: 'secret123' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user is inactive', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      await expect(
        service.login({ email: 'john@example.com', password: 'secret123' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password wrong', async () => {
      jest.spyOn(PasswordUtil.PasswordUtil, 'compare').mockResolvedValue(false);
      mockPrisma.user.findFirst.mockResolvedValue(mockUser);

      await expect(
        service.login({ email: 'john@example.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should revoke the refresh token', async () => {
      mockPrisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.logout('user-1', 'refresh.token');

      expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1', token: 'refresh.token' },
          data: { isRevoked: true },
        }),
      );
      expect(result.message).toBe('Logged out successfully');
    });
  });

  describe('refresh', () => {
    it('should rotate refresh token and return new tokens', async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue(mockRefreshToken);
      mockPrisma.refreshToken.update.mockResolvedValue({
        ...mockRefreshToken,
        isRevoked: true,
      });
      mockPrisma.refreshToken.create.mockResolvedValue({ id: 'rt-2' });

      const result = await service.refresh('refresh.token');

      expect(mockPrisma.refreshToken.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { isRevoked: true } }),
      );
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw UnauthorizedException if token is revoked', async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue({
        ...mockRefreshToken,
        isRevoked: true,
      });

      await expect(service.refresh('revoked.token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if token is expired', async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue({
        ...mockRefreshToken,
        expiresAt: new Date(Date.now() - 1000), // expired
      });

      await expect(service.refresh('expired.token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if token not found', async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue(null);

      await expect(service.refresh('nonexistent.token')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
