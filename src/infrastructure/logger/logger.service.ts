import { Injectable, Inject } from '@nestjs/common';
import { Logger } from 'nestjs-pino';

@Injectable()
export class LoggerService {
  constructor(@Inject(Logger) private readonly logger: Logger) {}

  log(message: string, context?: string) {
    this.logger.log(message, context);
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error({ message, trace }, context);
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, context);
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, context);
  }

  verbose(message: string, context?: string) {
    // Pino doesn't have verbose, use debug instead
    this.logger.debug(message, context);
  }

  // HTTP request logging
  http(request: any, response: any, responseTime: number) {
    const { method, url, headers } = request;
    const { statusCode } = response;

    this.logger.log({
      type: 'http',
      method,
      url,
      statusCode,
      responseTime: `${responseTime}ms`,
      userAgent: headers['user-agent'],
    });
  }

  // Service method logging
  service(serviceName: string, methodName: string, data?: any) {
    this.logger.log({
      type: 'service',
      service: serviceName,
      method: methodName,
      data,
    });
  }
}
