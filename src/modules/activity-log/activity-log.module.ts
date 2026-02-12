import { Module } from '@nestjs/common';
import { ActivityLogService } from './activity-log.service';
import { ActivityLogController } from './activity-log.controller';
import { ActivityLogConsumer } from './activity-log.consumer';

@Module({
  controllers: [ActivityLogController],
  providers: [ActivityLogService, ActivityLogConsumer],
  exports: [ActivityLogService],
})
export class ActivityLogModule {}
