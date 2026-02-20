import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiOkResponse,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ActivityLogService } from './activity-log.service';
import { QueryActivityLogDto } from './dto/query-activity-log.dto';
import { ActivityLogResponseDto } from './dto/activity-log-response.dto';
import {
  PaginatedResponseDto,
  PaginationMetaDto,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

const ActivityLogPaginatedDto = PaginatedResponseDto(ActivityLogResponseDto);

@ApiTags('Activity Logs')
@Controller({ path: 'activity-logs', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class ActivityLogController {
  constructor(private readonly activityLogService: ActivityLogService) {}

  @Get()
  @Permissions('activity-logs:read')
  @ApiOperation({
    summary: 'Get all activity logs with pagination and filters',
  })
  @ApiOkResponse({
    description: 'Paginated list of activity logs',
    type: ActivityLogPaginatedDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryActivityLogDto) {
    const result = await this.activityLogService.findAll(query);
    return {
      data: plainToInstance(ActivityLogResponseDto, result.data, {
        excludeExtraneousValues: true,
      }),
      meta: result.meta satisfies PaginationMetaDto,
    };
  }

  @Get(':id')
  @Permissions('activity-logs:read')
  @ApiOperation({ summary: 'Get an activity log by ID' })
  @ApiOkResponse({
    description: 'Activity log details',
    type: ActivityLogResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Activity log not found' })
  async findOne(@Param('id') id: string): Promise<ActivityLogResponseDto> {
    const log = await this.activityLogService.findOne(id);
    return plainToInstance(ActivityLogResponseDto, log, {
      excludeExtraneousValues: true,
    });
  }
}
