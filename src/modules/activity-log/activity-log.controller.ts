import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ActivityLogService } from './activity-log.service';
import { QueryActivityLogDto } from './dto/query-activity-log.dto';
import { ActivityLogResponseDto } from './dto/activity-log-response.dto';
import {
  PaginationMetaDto,
  ApiPaginatedResponse,
  ApiSingleResponse,
} from '../../common/dto/pagination-response.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

// ─── Helper ────────────────────────────────────────────────────────────────────

function toLog(data: any): ActivityLogResponseDto {
  return plainToInstance(ActivityLogResponseDto, data, {
    excludeExtraneousValues: true,
  });
}

// ─── Controller ────────────────────────────────────────────────────────────────

@ApiTags('Activity Logs')
@Controller({ path: 'activity-logs', version: '1' })
@UseGuards(PermissionsGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class ActivityLogController {
  constructor(private readonly activityLogService: ActivityLogService) {}

  // ── GET / ─────────────────────────────────────────────────────────────────
  @Get()
  @Permissions('activity-logs:read')
  @ApiOperation({
    summary: 'Get all activity logs with pagination and filters',
  })
  @ApiPaginatedResponse(
    ActivityLogResponseDto,
    'Paginated list of activity logs',
  )
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  async findAll(@Query() query: QueryActivityLogDto) {
    const { data, meta } = await this.activityLogService.findAll(query);
    return {
      data: data.map(toLog),
      meta: meta satisfies PaginationMetaDto,
    };
  }

  // ── GET /:id ──────────────────────────────────────────────────────────────
  @Get(':id')
  @Permissions('activity-logs:read')
  @ApiOperation({ summary: 'Get an activity log by ID' })
  @ApiSingleResponse(ActivityLogResponseDto, 'Activity log details')
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Activity log not found' })
  async findOne(@Param('id') id: string): Promise<ActivityLogResponseDto> {
    return toLog(await this.activityLogService.findOne(id));
  }
}
