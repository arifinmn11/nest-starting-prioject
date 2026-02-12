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
exports.ActivityLogConsumer = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const prisma_service_1 = require("../../infrastructure/prisma/prisma.service");
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
let ActivityLogConsumer = class ActivityLogConsumer extends bullmq_1.WorkerHost {
    prisma;
    logger;
    constructor(prisma, logger) {
        super();
        this.prisma = prisma;
        this.logger = logger;
    }
    async process(job) {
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
            this.logger.log(`Activity log created: ${action} on ${entity} by user ${userId || 'system'}`);
        }
        catch (error) {
            this.logger.error(`Failed to create activity log: ${error.message}`);
            throw error;
        }
    }
};
exports.ActivityLogConsumer = ActivityLogConsumer;
exports.ActivityLogConsumer = ActivityLogConsumer = __decorate([
    (0, common_1.Injectable)(),
    (0, bullmq_1.Processor)('activity-log'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        nestjs_pino_1.Logger])
], ActivityLogConsumer);
//# sourceMappingURL=activity-log.consumer.js.map