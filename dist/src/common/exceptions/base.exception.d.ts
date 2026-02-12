import { HttpException, HttpStatus } from '@nestjs/common';
export interface BaseExceptionOptions {
    statusCode: HttpStatus;
    errorCode: string;
    message: string;
    metadata?: any;
}
export declare class BaseException extends HttpException {
    readonly errorCode: string;
    readonly message: string;
    readonly statusCode: HttpStatus;
    readonly metadata?: any | undefined;
    constructor(errorCode: string, message: string, statusCode?: HttpStatus, metadata?: any | undefined);
}
export declare class BadRequestException extends BaseException {
    constructor(message: string, errorCode?: string, metadata?: any);
}
export declare class UnauthorizedException extends BaseException {
    constructor(message?: string, errorCode?: string, metadata?: any);
}
export declare class ForbiddenException extends BaseException {
    constructor(message?: string, errorCode?: string, metadata?: any);
}
export declare class NotFoundException extends BaseException {
    constructor(message: string, errorCode?: string, metadata?: any);
}
export declare class ConflictException extends BaseException {
    constructor(message: string, errorCode?: string, metadata?: any);
}
export declare class ValidationException extends BaseException {
    constructor(message: string, errorCode?: string, metadata?: any);
}
export declare class InternalServerException extends BaseException {
    constructor(message?: string, errorCode?: string, metadata?: any);
}
export declare class TooManyRequestsException extends BaseException {
    constructor(message?: string, errorCode?: string, metadata?: any);
}
