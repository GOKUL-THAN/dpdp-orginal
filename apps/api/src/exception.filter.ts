import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Logger } from '@nestjs/common';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger: Logger;

  constructor() {
    this.logger = new Logger(GlobalExceptionFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    const errorMessage =
      exception instanceof Error ? exception.message : 'Unknown error';

    // Attempt to extract correlation data from request
    const correlationId = (request as any)['correlationId'];
    const tenantId = (request as any)['tenantId'];

    this.logger.error(
      `[${correlationId}] [${tenantId}] ${request.method} ${request.url} - ${errorMessage}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: this.getErrorMessage(exception),
    };

    response.status(status).json(errorResponse);
  }

  private getErrorMessage(exception: unknown): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      return typeof response === 'string' ? response : JSON.stringify(response);
    }
    if (exception instanceof Error) {
      return exception.message;
    }
    return 'Internal server error';
  }
}