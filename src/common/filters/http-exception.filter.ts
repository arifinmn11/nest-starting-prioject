import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { BaseException } from '../exceptions/base.exception';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: any = {
      success: false,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
      data: null,
      timestamp: new Date().toISOString(),
    };

    if (exception instanceof BaseException) {
      // Custom base exceptions
      status = exception.statusCode;
      errorResponse.code = exception.errorCode;
      errorResponse.message = exception.message;
      if (exception.metadata?.errors) {
        errorResponse.errors = exception.metadata.errors;
      }
    } else if (exception instanceof HttpException) {
      // NestJS HTTP exceptions
      status = exception.getStatus();
      const exceptionResponse: any = exception.getResponse();

      errorResponse.code = this.getErrorCode(status);

      let msg = exceptionResponse?.message || exceptionResponse;
      if (Array.isArray(msg)) {
        msg = msg.join(', ');
      }
      errorResponse.message = msg;

      if (exceptionResponse?.errors) {
        errorResponse.errors = exceptionResponse.errors;
      }
    } else if (exception instanceof Error) {
      // Generic errors
      errorResponse.message = exception.message;
      if (process.env.NODE_ENV === 'development') {
        errorResponse.stack = exception.stack;
      }
    }

    // Log error
    this.logger.error(
      `${request.method} ${request.url}`,
      JSON.stringify({
        statusCode: status,
        errorResponse,
        stack: exception instanceof Error ? exception.stack : undefined,
      }),
    );

    response.status(status).json(errorResponse);
  }

  private getErrorCode(status: number): string {
    const codeMap = {
      [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
      [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
      [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
      [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
      [HttpStatus.CONFLICT]: 'CONFLICT',
      [HttpStatus.UNPROCESSABLE_ENTITY]: 'VALIDATION_ERROR',
      [HttpStatus.TOO_MANY_REQUESTS]: 'RATE_LIMIT_EXCEEDED',
      [HttpStatus.INTERNAL_SERVER_ERROR]: 'INTERNAL_ERROR',
    };

    return codeMap[status] || 'UNKNOWN_ERROR';
  }
}
