import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from './todo.entity.js';
import type { TodoFilter } from './todo-filter.js';

@Injectable()
export class TodosRepository {
  constructor(
    @InjectRepository(Todo) private readonly todos: Repository<Todo>,
  ) {}

  list(filter: TodoFilter): Promise<Todo[]> {
    switch (filter) {
      case 'all':
        return this.todos.find({ order: { id: 'DESC' } });
      case 'active':
        return this.todos.find({
          where: { completed: false },
          order: { id: 'DESC' },
        });
      case 'completed':
        return this.todos.find({
          where: { completed: true },
          order: { id: 'DESC' },
        });
      default: {
        const exhaustive: never = filter;
        throw new Error(`Unhandled filter: ${String(exhaustive)}`);
      }
    }
  }

  findById(id: number): Promise<Todo | null> {
    return this.todos.findOneBy({ id });
  }

  create(title: string): Promise<Todo> {
    return this.todos.save(this.todos.create({ title, completed: false }));
  }

  async updateTitle(id: number, title: string): Promise<boolean> {
    const result = await this.todos.update({ id }, { title });
    return (result.affected ?? 0) > 0;
  }

  async toggle(id: number): Promise<boolean> {
    const result = await this.todos
      .createQueryBuilder()
      .update(Todo)
      .set({
        completed: () =>
          'CASE WHEN completed = 1 THEN 0 ELSE 1 END',
      })
      .where('id = :id', { id })
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.todos.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  countAll(): Promise<number> {
    return this.todos.count();
  }

  countActive(): Promise<number> {
    return this.todos.count({ where: { completed: false } });
  }

  countCompleted(): Promise<number> {
    return this.todos.count({ where: { completed: true } });
  }
}
