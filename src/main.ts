import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { useContainer } from 'class-validator';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  // Enable DI for class-validator custom validators
  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  const configService = app.get(ConfigService);

  // Logger
  app.useLogger(app.get(Logger));

  // Security
  app.use(helmet());

  // CORS
  const corsOrigins = configService.get<string>('CORS_ORIGINS', '').split(',');
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
  });

  // Zod Validation Formatting
  const { ZodValidationPipe } = require('nestjs-zod');
  app.useGlobalPipes(
    new ZodValidationPipe({
      createValidationException: (error: any) => {
        // error here is typically a ZodError
        const { ValidationException } = require('./common/exceptions/base.exception');
        if (error.errors) {
          const mappedErrors = error.errors.map((err: any) => ({
            field: err.path.join('.'),
            message: err.message,
            code: 'VALIDATION_ERROR'
          }));

          return new ValidationException('Validation failed', 'VALIDATION_ERROR', {
            errors: mappedErrors,
          });
        }

        return new ValidationException('Validation failed', 'VALIDATION_ERROR', {
          errors: [{ field: 'unknown', message: error.message, code: 'VALIDATION_ERROR' }]
        });
      },
    }),
  );

  // Serve uploaded files statically at /uploads/*
  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads',
  });

  // API Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global prefix
  const apiPrefix = configService.get<string>('app.apiPrefix', 'api');
  app.setGlobalPrefix(apiPrefix);

  // Swagger Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('NestJS Enterprise Boilerplate')
    .setDescription(
      'Enterprise-ready NestJS API with Clean Architecture, RBAC, JWT Authentication, and Activity Logging',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentication', 'Authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Roles', 'Role management endpoints')
    .addTag('Permissions', 'Permission management endpoints')
    .addTag('Posts', 'Post management endpoints')
    .addTag('Activity Logs', 'Activity log tracking endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`/docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  // Start server
  const port = configService.get<number>('app.port', 3000);
  await app.listen(port);

  const logger = app.get(Logger);
  logger.log(
    `🚀 Application is running on: http://localhost:${port}/${apiPrefix}`,
  );
  logger.log(
    `📚 Swagger documentation: http://localhost:${port}/${apiPrefix}/docs`,
  );
  logger.log(`🌍 Environment: ${configService.get('app.env')}`);
}

bootstrap();
