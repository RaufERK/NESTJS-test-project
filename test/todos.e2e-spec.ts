import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../src/app.setup.js';

describe('Todos (e2e)', () => {
  let app: INestApplication;
  const dir = mkdtempSync(join(tmpdir(), 'todos-e2e-'));

  beforeAll(async () => {
    process.env.DATABASE_FILE = join(dir, 'test.sqlite');
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app as NestExpressApplication);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it('renders the empty list', async () => {
    const response = await request(app.getHttpServer()).get('/').expect(200);
    expect(response.text).toContain('Задачи');
    expect(response.text).toContain('Пока нет задач');
  });

  it('creates a todo and shows it on the list', async () => {
    await request(app.getHttpServer())
      .post('/todos')
      .type('form')
      .send({ title: 'Buy milk', filter: 'all' })
      .expect(303)
      .expect('Location', '/');

    const response = await request(app.getHttpServer()).get('/').expect(200);
    expect(response.text).toContain('Buy milk');
  });

  it('rejects an empty title', async () => {
    const response = await request(app.getHttpServer())
      .post('/todos')
      .type('form')
      .send({ title: '   ', filter: 'all' })
      .expect(303);

    expect(response.headers.location).toContain('error=');
  });

  it('toggles, edits and deletes a todo', async () => {
    await request(app.getHttpServer())
      .post('/todos')
      .type('form')
      .send({ title: 'Walk', filter: 'all' })
      .expect(303);

    const list = await request(app.getHttpServer()).get('/').expect(200);
    const idMatch = list.text.match(/\/todos\/(\d+)\/toggle/);
    expect(idMatch).toBeTruthy();
    const id = idMatch?.[1];

    await request(app.getHttpServer())
      .post(`/todos/${id}/toggle`)
      .type('form')
      .send({ filter: 'completed' })
      .expect(303)
      .expect('Location', '/?filter=completed');

    const completed = await request(app.getHttpServer())
      .get('/?filter=completed')
      .expect(200);
    expect(completed.text).toContain('Walk');

    await request(app.getHttpServer())
      .post(`/todos/${id}`)
      .type('form')
      .send({ title: 'Walk the dog', filter: 'all' })
      .expect(303);

    const edited = await request(app.getHttpServer()).get('/').expect(200);
    expect(edited.text).toContain('Walk the dog');

    await request(app.getHttpServer())
      .post(`/todos/${id}/delete`)
      .type('form')
      .send({ filter: 'all' })
      .expect(303);

    const afterDelete = await request(app.getHttpServer()).get('/').expect(200);
    expect(afterDelete.text).not.toContain('Walk the dog');
  });
});
