import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import { ActivityLogProcessor } from './processors/activity-log.processor';
import { EmailProcessor } from './processors/email.processor';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('redis.host'),
          port: configService.get('redis.port'),
          password: configService.get('redis.password'),
        },
      }),
    }),
    BullModule.registerQueue(
      { name: 'activity-log' },
      { name: 'email' },
    ),
  ],
  providers: [ActivityLogProcessor, EmailProcessor],
  exports: [BullModule],
})
export class QueueModule {}
