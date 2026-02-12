import { CanActivate, ExecutionContext } from '@nestjs/common';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { ConfigService } from '@nestjs/config';
export declare class RateLimitGuard implements CanActivate {
    private readonly redis;
    private readonly configService;
    constructor(redis: RedisService, configService: ConfigService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
