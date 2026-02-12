import { HttpException, HttpStatus } from '@nestjs/common';

export interface BaseExceptionOptions {
  statusCode: HttpStatus;
  errorCode: string;
  message: string;
  metadata?: any;
}

export class BaseException extends HttpException {
  constructor(
    public readonly errorCode: string,
    public readonly message: string,
    public readonly statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    public readonly metadata?: any,
  ) {
    super(
      {
        success: false,
        errorCode,
        message,
        metadata,
      },
      statusCode,
    );
  }
}

export class BadRequestException extends BaseException {
  constructor(message: string, errorCode = 'BAD_REQUEST', metadata?: any) {
    super(errorCode, message, HttpStatus.BAD_REQUEST, metadata);
  }
}

export class UnauthorizedException extends BaseException {
  constructor(message = 'Unauthorized', errorCode = 'UNAUTHORIZED', metadata?: any) {
    super(errorCode, message, HttpStatus.UNAUTHORIZED, metadata);
  }
}

export class ForbiddenException extends BaseException {
  constructor(message = 'Forbidden', errorCode = 'FORBIDDEN', metadata?: any) {
    super(errorCode, message, HttpStatus.FORBIDDEN, metadata);
  }
}

export class NotFoundException extends BaseException {
  constructor(message: string, errorCode = 'NOT_FOUND', metadata?: any) {
    super(errorCode, message, HttpStatus.NOT_FOUND, metadata);
  }
}

export class ConflictException extends BaseException {
  constructor(message: string, errorCode = 'CONFLICT', metadata?: any) {
    super(errorCode, message, HttpStatus.CONFLICT, metadata);
  }
}

export class ValidationException extends BaseException {
  constructor(message: string, errorCode = 'VALIDATION_ERROR', metadata?: any) {
    super(errorCode, message, HttpStatus.UNPROCESSABLE_ENTITY, metadata);
  }
}

export class InternalServerException extends BaseException {
  constructor(message = 'Internal server error', errorCode = 'INTERNAL_ERROR', metadata?: any) {
    super(errorCode, message, HttpStatus.INTERNAL_SERVER_ERROR, metadata);
  }
}

export class TooManyRequestsException extends BaseException {
  constructor(message = 'Too many requests', errorCode = 'RATE_LIMIT_EXCEEDED', metadata?: any) {
    super(errorCode, message, HttpStatus.TOO_MANY_REQUESTS, metadata);
  }
}
