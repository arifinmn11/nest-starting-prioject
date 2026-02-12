import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { Logger } from 'nestjs-pino';

interface ActivityLogJob {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: any;
}

@Injectable()
@Processor('activity-log')
export class ActivityLogConsumer extends WorkerHost {
  constructor(
    private prisma: PrismaService,
    private logger: Logger,
  ) {
    super();
  }

  async process(job: Job<ActivityLogJob>): Promise<void> {
    try {
      const { userId, action, entity, entityId, metadata } = job.data;

      await this.prisma.activityLog.create({
        data: {
          userId,
          action,
          entity,
          entityId,
          metadata,
        },
      });

      this.logger.log(
        `Activity log created: ${action} on ${entity} by user ${userId || 'system'}`,
      );
    } catch (error) {
      this.logger.error(`Failed to create activity log: ${error.message}`);
      throw error;
    }
  }
}
