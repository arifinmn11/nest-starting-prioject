"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const class_validator_1 = require("class-validator");
const helmet_1 = __importDefault(require("helmet"));
const nestjs_pino_1 = require("nestjs-pino");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        bufferLogs: true,
    });
    (0, class_validator_1.useContainer)(app.select(app_module_1.AppModule), { fallbackOnErrors: true });
    const configService = app.get(config_1.ConfigService);
    app.useLogger(app.get(nestjs_pino_1.Logger));
    app.use((0, helmet_1.default)());
    const corsOrigins = configService.get('CORS_ORIGINS', '').split(',');
    app.enableCors({
        origin: corsOrigins,
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: false,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    app.enableVersioning({
        type: common_1.VersioningType.URI,
        defaultVersion: '1',
    });
    const apiPrefix = configService.get('app.apiPrefix', 'api');
    app.setGlobalPrefix(apiPrefix);
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('NestJS Enterprise Boilerplate')
        .setDescription('Enterprise-ready NestJS API with Clean Architecture, RBAC, JWT Authentication, and Activity Logging')
        .setVersion('1.0')
        .addBearerAuth()
        .addTag('Authentication', 'Authentication endpoints')
        .addTag('Users', 'User management endpoints')
        .addTag('Roles', 'Role management endpoints')
        .addTag('Permissions', 'Permission management endpoints')
        .addTag('Posts', 'Post management endpoints')
        .addTag('Activity Logs', 'Activity log tracking endpoints')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            tagsSorter: 'alpha',
            operationsSorter: 'alpha',
        },
    });
    const port = configService.get('app.port', 3000);
    await app.listen(port);
    const logger = app.get(nestjs_pino_1.Logger);
    logger.log(`🚀 Application is running on: http://localhost:${port}/${apiPrefix}`);
    logger.log(`📚 Swagger documentation: http://localhost:${port}/${apiPrefix}/docs`);
    logger.log(`🌍 Environment: ${configService.get('app.env')}`);
}
bootstrap();
//# sourceMappingURL=main.js.map