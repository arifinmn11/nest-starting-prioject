import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import {
  AuthUserResponseDto,
  AuthTokenResponseDto,
  RefreshTokenResponseDto,
  LogoutResponseDto,
} from './dto/auth-response.dto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

const mockServiceUser = {
  id: 'user-1',
  email: 'john@example.com',
  firstName: 'John',
  lastName: 'Doe',
  // These should be stripped by DTO:
  password: 'hashed_password',
  isActive: true,
  deletedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: null,
  updatedBy: null,
};

const mockAuthResult = {
  user: mockServiceUser,
  accessToken: 'access.token.here',
  refreshToken: 'refresh.token.here',
};

const mockAuthService = {
  register: jest.fn(),
  login: jest.fn(),
  logout: jest.fn(),
  refresh: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);
    jest.clearAllMocks();
    mockAuthService.register.mockResolvedValue(mockAuthResult);
    mockAuthService.login.mockResolvedValue(mockAuthResult);
    mockAuthService.logout.mockResolvedValue({
      message: 'Logged out successfully',
    });
    mockAuthService.refresh.mockResolvedValue({
      accessToken: 'new.access.token',
      refreshToken: 'new.refresh.token',
    });
  });

  describe('register', () => {
    it('should register and return tokens with user', async () => {
      const dto: RegisterDto = {
        email: 'john@example.com',
        password: 'secret123',
        firstName: 'John',
        lastName: 'Doe',
      };
      const result = await controller.register(dto);

      expect(mockAuthService.register).toHaveBeenCalledWith(dto);
      expect(result.accessToken).toBe('access.token.here');
      expect(result.user).toBeInstanceOf(AuthUserResponseDto);
      expect(result.user.email).toBe('john@example.com');
    });

    it('should NOT expose password or sensitive fields', async () => {
      const result = await controller.register({
        email: 'john@example.com',
        password: 'secret123',
      });

      expect((result.user as any).password).toBeUndefined();
      expect((result.user as any).isActive).toBeUndefined();
      expect((result.user as any).deletedAt).toBeUndefined();
    });
  });

  describe('login', () => {
    it('should login and return tokens with user', async () => {
      const dto: LoginDto = {
        email: 'john@example.com',
        password: 'secret123',
      };
      const result = await controller.login(dto);

      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
      expect(result.accessToken).toBeDefined();
      expect(result.user).toBeInstanceOf(AuthUserResponseDto);
    });

    it('should NOT expose password on login', async () => {
      const result = await controller.login({
        email: 'john@example.com',
        password: 'secret123',
      });
      expect((result.user as any).password).toBeUndefined();
    });
  });

  describe('logout', () => {
    it('should call logout and return success message', async () => {
      const dto: RefreshTokenDto = { refreshToken: 'refresh.token.here' };
      const result = await controller.logout({ id: 'user-1' }, dto);

      expect(mockAuthService.logout).toHaveBeenCalledWith(
        'user-1',
        'refresh.token.here',
      );
      expect(result.message).toBe('Logged out successfully');
    });
  });

  describe('refresh', () => {
    it('should return new tokens on refresh', async () => {
      const dto: RefreshTokenDto = { refreshToken: 'old.refresh.token' };
      const result = await controller.refresh(dto);

      expect(mockAuthService.refresh).toHaveBeenCalledWith('old.refresh.token');
      expect(result.accessToken).toBe('new.access.token');
      expect(result.refreshToken).toBe('new.refresh.token');
    });
  });

  describe('getMe', () => {
    it('should return current user info without sensitive fields', async () => {
      const result = await controller.getMe(mockServiceUser);

      expect(result.user).toBeInstanceOf(AuthUserResponseDto);
      expect(result.user.email).toBe('john@example.com');
      expect((result.user as any).password).toBeUndefined();
      expect((result.user as any).isActive).toBeUndefined();
    });
  });
});
