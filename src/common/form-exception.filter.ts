import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { listPath } from '../todos/list-path.js';
import { isTodoFilter, type TodoFilter } from '../todos/todo-filter.js';

@Catch()
export class FormExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(FormExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const message = this.readMessage(exception);

      if (this.wantsHtml(req) && status < 500) {
        res.redirect(303, listPath(this.readFilter(req), message));
        return;
      }

      res.status(status).json(exception.getResponse());
      return;
    }

    this.logger.error(exception);
    if (this.wantsHtml(req)) {
      res.redirect(303, listPath(this.readFilter(req), 'Внутренняя ошибка'));
      return;
    }

    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    });
  }

  private wantsHtml(req: Request): boolean {
    return Boolean(req.accepts('html'));
  }

  private readFilter(req: Request): TodoFilter {
    const raw =
      (typeof req.body === 'object' &&
        req.body !== null &&
        'filter' in req.body &&
        typeof req.body.filter === 'string' &&
        req.body.filter) ||
      (typeof req.query.filter === 'string' ? req.query.filter : 'all');

    return isTodoFilter(raw) ? raw : 'all';
  }

  private readMessage(exception: HttpException): string {
    const body = exception.getResponse();
    if (typeof body === 'string') {
      return body;
    }

    const message = (body as { message?: string | string[] }).message;
    if (Array.isArray(message)) {
      return message.map((item) => this.stripFieldPrefix(item)).join('; ');
    }
    return this.stripFieldPrefix(message ?? exception.message);
  }

  private stripFieldPrefix(message: string): string {
    return message.replace(/^[a-zA-Z0-9_.]+:\s+/, '');
  }
}
