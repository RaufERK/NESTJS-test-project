import { Injectable, NotFoundException } from '@nestjs/common';
import { toTodoView, type TodoView } from './todo.mapper.js';
import type { TodoFilter } from './todo-filter.js';
import { TodosRepository } from './todos.repository.js';

export type TodoListView = {
  todos: TodoView[];
  counts: {
    all: number;
    active: number;
    completed: number;
  };
};

@Injectable()
export class TodosService {
  constructor(private readonly todos: TodosRepository) {}

  async list(filter: TodoFilter): Promise<TodoListView> {
    const [items, all, active, completed] = await Promise.all([
      this.todos.list(filter),
      this.todos.countAll(),
      this.todos.countActive(),
      this.todos.countCompleted(),
    ]);

    return {
      todos: items.map(toTodoView),
      counts: { all, active, completed },
    };
  }

  async getById(id: number): Promise<TodoView> {
    const todo = await this.todos.findById(id);
    if (!todo) {
      throw new NotFoundException('Задача не найдена');
    }
    return toTodoView(todo);
  }

  async create(title: string): Promise<TodoView> {
    const todo = await this.todos.create(title);
    return toTodoView(todo);
  }

  async updateTitle(id: number, title: string): Promise<void> {
    const updated = await this.todos.updateTitle(id, title);
    if (!updated) {
      throw new NotFoundException('Задача не найдена');
    }
  }

  async toggle(id: number): Promise<void> {
    const updated = await this.todos.toggle(id);
    if (!updated) {
      throw new NotFoundException('Задача не найдена');
    }
  }

  async remove(id: number): Promise<void> {
    const removed = await this.todos.remove(id);
    if (!removed) {
      throw new NotFoundException('Задача не найдена');
    }
  }
}
