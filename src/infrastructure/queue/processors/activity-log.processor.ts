import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Processor('activity-log')
export class ActivityLogProcessor extends WorkerHost {
  private readonly logger = new Logger(ActivityLogProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job): Promise<any> {
    this.logger.debug(`Processing activity log job: ${job.id}`);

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

      this.logger.log(`Activity log created for job: ${job.id}`);
      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to create activity log: ${error.message}`, error.stack);
      throw error;
    }
  }
}
