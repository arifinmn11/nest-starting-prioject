import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';

export const AUDIT_KEY = 'audit';
export const Audit = () => Reflect.metadata(AUDIT_KEY, true);

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Add audit information to request body for create/update operations
    if (user && (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH')) {
      // Build full name from firstName and lastName
      const fullName = [user.firstName, user.lastName]
        .filter(Boolean)
        .join(' ')
        .trim() || user.email; // Fallback to email if no name

      if (request.method === 'POST' && request.body) {
        request.body.createdBy = fullName;
      }
      if ((request.method === 'PUT' || request.method === 'PATCH') && request.body) {
        request.body.updatedBy = fullName;
      }
    }

    return next.handle().pipe(
      tap(() => {
        // Can be used for additional audit logging if needed
      }),
    );
  }
}
