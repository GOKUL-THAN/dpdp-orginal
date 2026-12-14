import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Logger } from '@nestjs/common';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger: Logger;

  constructor() {
    this.logger = new Logger(LoggingInterceptor.name);
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const now = Date.now();
    const correlationId = request['correlationId'];
    const tenantId = request['tenantId'];

    // Log request start
    this.logger.log(
      `[${correlationId}] [${tenantId}] ${request.method} ${request.url} - request started`,
    );

    return next.handle().pipe(
      map((data: any) => {
        const responseTime = Date.now() - now;

        // Log response
        this.logger.log(
          `[${correlationId}] [${tenantId}] ${request.method} ${request.url} - ${response.statusCode} - ${responseTime}ms`,
        );

        // Redact sensitive data from response if needed
        return this.redactSensitiveData(data);
      }),
    );
  }

  private redactSensitiveData(data: any): any {
    if (typeof data !== 'object' || data === null) {
      return data;
    }

    const redacted = { ...data };

    // Common sensitive fields to redact
    const sensitiveFields = ['password', 'secret', 'token', 'key', 'ssn'];

    for (const key of Object.keys(redacted)) {
      if (sensitiveFields.some((field) => key.includes(field))) {
        redacted[key] = '[REDACTED]';
      } else if (typeof redacted[key] === 'object') {
        redacted[key] = this.redactSensitiveData(redacted[key]);
      }
    }

    return redacted;
  }
}