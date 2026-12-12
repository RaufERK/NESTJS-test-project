import { z } from 'zod';
import { TODO_FILTERS } from './todo-filter.js';

export const todoIdSchema = z.coerce.number().int().positive();

export const todoFilterSchema = z.enum(TODO_FILTERS).catch('all');

export const listTodosQuerySchema = z.object({
  filter: todoFilterSchema.default('all'),
  error: z.string().max(300).optional(),
});

export const createTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Введите текст задачи')
    .max(200, 'Текст задачи не длиннее 200 символов'),
  filter: todoFilterSchema.default('all'),
});

export const updateTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Введите текст задачи')
    .max(200, 'Текст задачи не длиннее 200 символов'),
  filter: todoFilterSchema.default('all'),
});

export const todoActionSchema = z.object({
  filter: todoFilterSchema.default('all'),
});

export type ListTodosQuery = z.infer<typeof listTodosQuerySchema>;
export type CreateTodo = z.infer<typeof createTodoSchema>;
export type UpdateTodo = z.infer<typeof updateTodoSchema>;
export type TodoAction = z.infer<typeof todoActionSchema>;
