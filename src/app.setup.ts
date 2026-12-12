import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { FormExceptionFilter } from './common/form-exception.filter.js';

export function configureApp(app: NestExpressApplication): void {
  app.setLocal('layout', 'layouts/app');
  app.useStaticAssets(join(import.meta.dirname, '..', 'public'));
  app.setBaseViewsDir(join(import.meta.dirname, '..', 'views'));
  app.setViewEngine('hbs');
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useGlobalFilters(new FormExceptionFilter());
}
