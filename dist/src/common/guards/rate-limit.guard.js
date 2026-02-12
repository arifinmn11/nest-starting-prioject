"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitGuard = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("../../infrastructure/redis/redis.service");
const exceptions_1 = require("../exceptions");
const config_1 = require("@nestjs/config");
let RateLimitGuard = class RateLimitGuard {
    redis;
    configService;
    constructor(redis, configService) {
        this.redis = redis;
        this.configService = configService;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const ip = request.ip || request.connection.remoteAddress;
        const userId = request.user?.id;
        const identifier = userId || ip;
        const key = `rate-limit:${identifier}`;
        const ttl = this.configService.get('RATE_LIMIT_TTL', 60);
        const max = this.configService.get('RATE_LIMIT_MAX', 100);
        const current = await this.redis.incr(key);
        if (current === 1) {
            await this.redis.expire(key, ttl);
        }
        if (current > max) {
            const remaining = await this.redis.ttl(key);
            throw new exceptions_1.TooManyRequestsException(`Rate limit exceeded. Try again in ${remaining} seconds`, 'RATE_LIMIT_EXCEEDED', { retryAfter: remaining });
        }
        const response = context.switchToHttp().getResponse();
        response.setHeader('X-RateLimit-Limit', max);
        response.setHeader('X-RateLimit-Remaining', Math.max(0, max - current));
        response.setHeader('X-RateLimit-Reset', Date.now() + ttl * 1000);
        return true;
    }
};
exports.RateLimitGuard = RateLimitGuard;
exports.RateLimitGuard = RateLimitGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService,
        config_1.ConfigService])
], RateLimitGuard);
//# sourceMappingURL=rate-limit.guard.js.map