import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Render,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { listPath } from './list-path.js';
import type { TodoFilter } from './todo-filter.js';
import {
  createTodoSchema,
  listTodosQuerySchema,
  todoActionSchema,
  todoIdSchema,
  updateTodoSchema,
  type CreateTodo,
  type ListTodosQuery,
  type TodoAction,
  type UpdateTodo,
} from './todos.schemas.js';
import { TodosService } from './todos.service.js';

const FILTER_LABELS: Record<TodoFilter, string> = {
  all: 'Все',
  active: 'Активные',
  completed: 'Выполненные',
};

@Controller()
export class TodosController {
  constructor(private readonly todos: TodosService) {}

  @Get()
  @Render('todos/index')
  async index(@Query({ schema: listTodosQuerySchema }) query: ListTodosQuery) {
    const list = await this.todos.list(query.filter);

    return {
      title: 'Задачи',
      todos: list.todos,
      counts: list.counts,
      filter: query.filter,
      error: query.error,
      filters: (Object.keys(FILTER_LABELS) as TodoFilter[]).map((id) => ({
        id,
        label: FILTER_LABELS[id],
        href: listPath(id),
        active: id === query.filter,
        count: list.counts[id],
      })),
    };
  }

  @Get('todos/:id/edit')
  @Render('todos/edit')
  async edit(
    @Param('id', { schema: todoIdSchema }) id: number,
    @Query({ schema: todoActionSchema }) query: TodoAction,
  ) {
    const todo = await this.todos.getById(id);
    return {
      title: 'Редактирование',
      todo,
      filter: query.filter,
      backHref: listPath(query.filter),
    };
  }

  @Post('todos')
  async create(
    @Body({ schema: createTodoSchema }) body: CreateTodo,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.todos.create(body.title);
    res.redirect(303, listPath(body.filter));
  }

  @Post('todos/:id')
  async update(
    @Param('id', { schema: todoIdSchema }) id: number,
    @Body({ schema: updateTodoSchema }) body: UpdateTodo,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.todos.updateTitle(id, body.title);
    res.redirect(303, listPath(body.filter));
  }

  @Post('todos/:id/toggle')
  async toggle(
    @Param('id', { schema: todoIdSchema }) id: number,
    @Body({ schema: todoActionSchema }) body: TodoAction,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.todos.toggle(id);
    res.redirect(303, listPath(body.filter));
  }

  @Post('todos/:id/delete')
  async remove(
    @Param('id', { schema: todoIdSchema }) id: number,
    @Body({ schema: todoActionSchema }) body: TodoAction,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.todos.remove(id);
    res.redirect(303, listPath(body.filter));
  }
}
