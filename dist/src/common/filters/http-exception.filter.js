"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const base_exception_1 = require("../exceptions/base.exception");
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    logger = new common_1.Logger(HttpExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let errorResponse = {
            success: false,
            errorCode: 'INTERNAL_ERROR',
            message: 'Internal server error',
            timestamp: new Date().toISOString(),
            path: request.url,
        };
        if (exception instanceof base_exception_1.BaseException) {
            status = exception.statusCode;
            errorResponse = {
                success: false,
                errorCode: exception.errorCode,
                message: exception.message,
                metadata: exception.metadata,
                timestamp: new Date().toISOString(),
                path: request.url,
            };
        }
        else if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            errorResponse = {
                success: false,
                errorCode: this.getErrorCode(status),
                message: exceptionResponse.message || exceptionResponse,
                errors: exceptionResponse.errors || exceptionResponse.message,
                timestamp: new Date().toISOString(),
                path: request.url,
            };
        }
        else if (exception instanceof Error) {
            errorResponse.message = exception.message;
            errorResponse.stack = process.env.NODE_ENV === 'development' ? exception.stack : undefined;
        }
        this.logger.error(`${request.method} ${request.url}`, JSON.stringify({
            statusCode: status,
            errorResponse,
            stack: exception instanceof Error ? exception.stack : undefined,
        }));
        response.status(status).json(errorResponse);
    }
    getErrorCode(status) {
        const codeMap = {
            [common_1.HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
            [common_1.HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
            [common_1.HttpStatus.FORBIDDEN]: 'FORBIDDEN',
            [common_1.HttpStatus.NOT_FOUND]: 'NOT_FOUND',
            [common_1.HttpStatus.CONFLICT]: 'CONFLICT',
            [common_1.HttpStatus.UNPROCESSABLE_ENTITY]: 'VALIDATION_ERROR',
            [common_1.HttpStatus.TOO_MANY_REQUESTS]: 'RATE_LIMIT_EXCEEDED',
            [common_1.HttpStatus.INTERNAL_SERVER_ERROR]: 'INTERNAL_ERROR',
        };
        return codeMap[status] || 'UNKNOWN_ERROR';
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map