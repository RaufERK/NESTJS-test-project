import type { TodoFilter } from './todo-filter.js';

export function listPath(filter: TodoFilter, error?: string): string {
  const params = new URLSearchParams();
  if (filter !== 'all') {
    params.set('filter', filter);
  }
  if (error) {
    params.set('error', error);
  }
  const query = params.toString();
  return query ? `/?${query}` : '/';
}
