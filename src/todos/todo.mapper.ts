import type { Todo } from './todo.entity.js';

export type TodoView = {
  id: number;
  title: string;
  completed: boolean;
};

export function toTodoView(todo: Todo): TodoView {
  return {
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
  };
}
