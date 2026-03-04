import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import {
  AuthTokenResponseDto,
  AuthUserResponseDto,
  RefreshTokenResponseDto,
  LogoutResponseDto,
  MeResponseDto,
  MenusResponseDto,
} from './dto/auth-response.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiCreatedResponse({
    description: 'User successfully registered',
    type: AuthTokenResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(@Body() dto: RegisterDto): Promise<AuthTokenResponseDto> {
    const result = await this.authService.register(dto);
    return {
      user: plainToInstance(AuthUserResponseDto, result.user, {
        excludeExtraneousValues: true,
      }),
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiOkResponse({
    description: 'User successfully logged in',
    type: AuthTokenResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() dto: LoginDto): Promise<AuthTokenResponseDto> {
    console.log(dto);
    const result = await this.authService.login(dto);
    console.log(result);
    return {
      user: plainToInstance(AuthUserResponseDto, result.user, {
        excludeExtraneousValues: true,
      }),
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  @ApiOkResponse({
    description: 'User successfully logged out',
    type: LogoutResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async logout(
    @CurrentUser() user: any,
    @Body() dto: RefreshTokenDto,
  ): Promise<LogoutResponseDto> {
    return this.authService.logout(user.id, dto.refreshToken);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiOkResponse({
    description: 'Token successfully refreshed',
    type: RefreshTokenResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refresh(
    @Body() dto: RefreshTokenDto,
  ): Promise<RefreshTokenResponseDto> {
    return this.authService.refresh(dto.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated user' })
  @ApiOkResponse({ description: 'Current user info', type: MeResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMe(@CurrentUser() user: any): Promise<MeResponseDto> {
    return {
      user: plainToInstance(AuthUserResponseDto, user, {
        excludeExtraneousValues: true,
      }),
    };
  }

  // ── GET /auth/me/menus ────────────────────────────────────────────────────
  @Get('me/menus')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get menus the current user is allowed to access',
    description:
      'Returns a list of resources (menus) grouped by action based on the ' +
      "permissions assigned to the user's roles. Use this to drive dynamic " +
      'sidebar/menu rendering on the frontend.',
  })
  @ApiOkResponse({
    description: 'Menu access list for the authenticated user',
    type: MenusResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMenus(@CurrentUser() user: any): Promise<MenusResponseDto> {
    return this.authService.getMenus(user.id);
  }
}
