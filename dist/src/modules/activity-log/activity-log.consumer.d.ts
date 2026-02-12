import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { Logger } from 'nestjs-pino';
interface ActivityLogJob {
    userId?: string;
    action: string;
    entity: string;
    entityId?: string;
    metadata?: any;
}
export declare class ActivityLogConsumer extends WorkerHost {
    private prisma;
    private logger;
    constructor(prisma: PrismaService, logger: Logger);
    process(job: Job<ActivityLogJob>): Promise<void>;
}
export {};
