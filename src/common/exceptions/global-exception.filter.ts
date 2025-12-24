import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'crypto';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    const status = 
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
        
    const message = 
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';
        
    const errorId = randomUUID();
    
    // Log the error with a unique ID for tracing
    this.logger.error(
      `[${errorId}] ${exception.message || 'Internal server error'}`,
      exception.stack,
    );

    response.status(status).json({
      success: false,
      error: {
        statusCode: status,
        message: typeof message === 'object' && 'message' in message ? message.message : message,
        errorId,
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    });
  }
}
