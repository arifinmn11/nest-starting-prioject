import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
export declare const AUDIT_KEY = "audit";
export declare const Audit: () => {
    (target: Function): void;
    (target: Object, propertyKey: string | symbol): void;
};
export declare class AuditInterceptor implements NestInterceptor {
    private reflector;
    constructor(reflector: Reflector);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
}
