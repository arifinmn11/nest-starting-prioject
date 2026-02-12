"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const app_config_1 = __importDefault(require("./config/app.config"));
const database_config_1 = __importDefault(require("./config/database.config"));
const jwt_config_1 = __importDefault(require("./config/jwt.config"));
const redis_config_1 = __importDefault(require("./config/redis.config"));
const env_validation_1 = require("./config/env.validation");
const prisma_module_1 = require("./infrastructure/prisma/prisma.module");
const logger_module_1 = require("./infrastructure/logger/logger.module");
const redis_module_1 = require("./infrastructure/redis/redis.module");
const queue_module_1 = require("./infrastructure/queue/queue.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const response_interceptor_1 = require("./common/interceptors/response.interceptor");
const audit_interceptor_1 = require("./common/interceptors/audit.interceptor");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const validators_1 = require("./common/validators");
const auth_module_1 = require("./modules/auth/auth.module");
const permission_module_1 = require("./modules/permission/permission.module");
const role_module_1 = require("./modules/role/role.module");
const user_module_1 = require("./modules/user/user.module");
const post_module_1 = require("./modules/post/post.module");
const activity_log_module_1 = require("./modules/activity-log/activity-log.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [app_config_1.default, database_config_1.default, jwt_config_1.default, redis_config_1.default],
                validate: env_validation_1.validateEnv,
            }),
            logger_module_1.LoggerModule,
            prisma_module_1.PrismaModule,
            redis_module_1.RedisModule,
            queue_module_1.QueueModule,
            auth_module_1.AuthModule,
            permission_module_1.PermissionModule,
            role_module_1.RoleModule,
            user_module_1.UserModule,
            post_module_1.PostModule,
            activity_log_module_1.ActivityLogModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_FILTER,
                useClass: http_exception_filter_1.HttpExceptionFilter,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: response_interceptor_1.ResponseInterceptor,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: audit_interceptor_1.AuditInterceptor,
            },
            validators_1.IsUniqueConstraint,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map