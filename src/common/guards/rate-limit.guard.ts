import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { TooManyRequestsException } from '../exceptions';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly redis: RedisService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.connection.remoteAddress;
    const userId = request.user?.id;

    // Use user ID if authenticated, otherwise use IP
    const identifier = userId || ip;
    const key = `rate-limit:${identifier}`;

    const ttl = this.configService.get<number>('RATE_LIMIT_TTL', 60);
    const max = this.configService.get<number>('RATE_LIMIT_MAX', 100);

    // Increment request count
    const current = await this.redis.incr(key);

    // Set expiry on first request
    if (current === 1) {
      await this.redis.expire(key, ttl);
    }

    // Check if limit exceeded
    if (current > max) {
      const remaining = await this.redis.ttl(key);
      throw new TooManyRequestsException(
        `Rate limit exceeded. Try again in ${remaining} seconds`,
        'RATE_LIMIT_EXCEEDED',
        { retryAfter: remaining },
      );
    }

    // Add rate limit headers
    const response = context.switchToHttp().getResponse();
    response.setHeader('X-RateLimit-Limit', max);
    response.setHeader('X-RateLimit-Remaining', Math.max(0, max - current));
    response.setHeader('X-RateLimit-Reset', Date.now() + ttl * 1000);

    return true;
  }
}
