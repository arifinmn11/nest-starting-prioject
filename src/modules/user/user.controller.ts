import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AssignRolesDto } from './dto/assign-roles.dto';
import {
  UserResponseDto,
  UserRolesResponseDto,
  UserRoleRefResponseDto,
} from './dto/user-response.dto';
import {
  PaginationMetaDto,
  ApiPaginatedResponse,
  ApiSingleResponse,
  SingleApiResponseDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Users')
@Controller({ path: 'users', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('users:create')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiCreatedResponse({
    description: 'User successfully created',
    type: SingleApiResponseDto(UserResponseDto),
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async create(
    @Body() dto: CreateUserDto,
    @CurrentUser() user: any,
  ): Promise<UserResponseDto> {
    const result = await this.userService.create(dto, user);
    return plainToInstance(UserResponseDto, result, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @Permissions('users:read')
  @ApiOperation({ summary: 'Get all users with pagination and filters' })
  @ApiPaginatedResponse(UserResponseDto, 'Paginated list of users')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryUserDto) {
    const result = await this.userService.findAll(query);
    return {
      data: plainToInstance(UserResponseDto, result.data, {
        excludeExtraneousValues: true,
      }),
      meta: result.meta satisfies PaginationMetaDto,
    };
  }

  @Get(':id')
  @Permissions('users:read')
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiSingleResponse(UserResponseDto, 'User details')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(@Param('id') id: string): Promise<UserResponseDto> {
    const user = await this.userService.findOne(id);
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  @Patch(':id')
  @Permissions('users:update')
  @ApiOperation({ summary: 'Update a user' })
  @ApiSingleResponse(UserResponseDto, 'User successfully updated')
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: any,
  ): Promise<UserResponseDto> {
    const result = await this.userService.update(id, dto, user);
    return plainToInstance(UserResponseDto, result, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @Permissions('users:delete')
  @ApiOperation({ summary: 'Soft delete a user' })
  @ApiResponse({ status: 200, description: 'User successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.userService.remove(id);
  }

  @Post(':id/roles')
  @Permissions('users:update')
  @ApiOperation({ summary: 'Assign roles to a user' })
  @ApiSingleResponse(UserRolesResponseDto, 'Roles successfully assigned')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User or role not found' })
  async assignRoles(
    @Param('id') id: string,
    @Body() dto: AssignRolesDto,
  ): Promise<UserRolesResponseDto> {
    const result = await this.userService.assignRoles(id, dto);
    return {
      userId: result.userId,
      roles: plainToInstance(UserRoleRefResponseDto, result.roles, {
        excludeExtraneousValues: true,
      }),
    };
  }

  @Get(':id/roles')
  @Permissions('users:read')
  @ApiOperation({ summary: 'Get all roles for a user' })
  @ApiSingleResponse(UserRolesResponseDto, 'List of roles for the user')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getRoles(@Param('id') id: string): Promise<UserRolesResponseDto> {
    const result = await this.userService.getRoles(id);
    return {
      userId: result.userId,
      roles: plainToInstance(UserRoleRefResponseDto, result.roles, {
        excludeExtraneousValues: true,
      }),
    };
  }
}
