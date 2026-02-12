import { Logger } from 'nestjs-pino';
export declare class LoggerService {
    private readonly logger;
    constructor(logger: Logger);
    log(message: string, context?: string): void;
    error(message: string, trace?: string, context?: string): void;
    warn(message: string, context?: string): void;
    debug(message: string, context?: string): void;
    verbose(message: string, context?: string): void;
    http(request: any, response: any, responseTime: number): void;
    service(serviceName: string, methodName: string, data?: any): void;
}
