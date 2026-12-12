export const TODO_FILTERS = ['all', 'active', 'completed'] as const;

export type TodoFilter = (typeof TODO_FILTERS)[number];

export function isTodoFilter(value: string): value is TodoFilter {
  return (TODO_FILTERS as readonly string[]).includes(value);
}
