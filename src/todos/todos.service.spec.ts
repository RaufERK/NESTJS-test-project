import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { TodosRepository } from './todos.repository.js';
import { TodosService } from './todos.service.js';

describe('TodosService', () => {
  const repository = {
    list: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    updateTitle: vi.fn(),
    toggle: vi.fn(),
    remove: vi.fn(),
    countAll: vi.fn(),
    countActive: vi.fn(),
    countCompleted: vi.fn(),
  };

  let service: TodosService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        TodosService,
        { provide: TodosRepository, useValue: repository },
      ],
    }).compile();

    service = moduleRef.get(TodosService);
  });

  it('maps listed todos to view models', async () => {
    repository.list.mockResolvedValue([
      { id: 1, title: 'Learn Nest', completed: false },
    ]);
    repository.countAll.mockResolvedValue(1);
    repository.countActive.mockResolvedValue(1);
    repository.countCompleted.mockResolvedValue(0);

    await expect(service.list('all')).resolves.toEqual({
      todos: [{ id: 1, title: 'Learn Nest', completed: false }],
      counts: { all: 1, active: 1, completed: 0 },
    });
  });

  it('throws 404 when a todo is missing', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.getById(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws 404 when toggle does not update a row', async () => {
    repository.toggle.mockResolvedValue(false);

    await expect(service.toggle(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});
