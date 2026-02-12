import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ActivityLogService } from './activity-log.service';
import { QueryActivityLogDto } from './dto/query-activity-log.dto';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Activity Logs')
@Controller({ path: 'activity-logs', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class ActivityLogController {
  constructor(private readonly activityLogService: ActivityLogService) {}

  @Get()
  @Permissions('activity-logs:read')
  @ApiOperation({ summary: 'Get all activity logs with pagination and filters' })
  @ApiResponse({ status: 200, description: 'List of activity logs' })
  findAll(@Query() query: QueryActivityLogDto) {
    return this.activityLogService.findAll(query);
  }

  @Get(':id')
  @Permissions('activity-logs:read')
  @ApiOperation({ summary: 'Get an activity log by ID' })
  @ApiResponse({ status: 200, description: 'Activity log details' })
  @ApiResponse({ status: 404, description: 'Activity log not found' })
  findOne(@Param('id') id: string) {
    return this.activityLogService.findOne(id);
  }
}
