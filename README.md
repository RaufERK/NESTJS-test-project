# Учебный Todo List на NestJS

Простой серверный Todo List: NestJS, TypeScript, SQLite, TypeORM и шаблоны Handlebars.

## Что внутри

- `TodosModule` — отдельный модуль со списком задач
- контроллер принимает HTTP и отдаёт HTML
- сервис содержит правила
- репозиторий работает с SQLite через TypeORM
- Zod-схемы проверяют формы и query-параметры
- Handlebars собирает страницы на сервере

## Запуск

Нужны Node.js `v24.22.1` и npm. Если терминал только что открыт:

```bash
source ~/.zshrc
node -v
```

Установка и старт:

```bash
npm install
npm run start:dev
```

Откройте [http://localhost:3000](http://localhost:3000).

Файл базы создаётся автоматически: `data/todos.sqlite`.

## Полезные команды

```bash
npm run start:dev   # разработка с перезапуском
npm run build       # сборка
npm test            # unit-тесты
npm run test:e2e    # e2e-тесты
```

## Как устроен запрос

1. Браузер открывает `/`.
2. `TodosController` читает фильтр и просит список у `TodosService`.
3. Сервис берёт задачи из SQLite.
4. Handlebars собирает HTML.
5. Формы отправляют обычный POST, после действия браузер возвращается на список.

## Важно для учёбы

`synchronize: true` удобно для локальной учебной базы: TypeORM сам создаёт таблицу. Для боевой базы так делать нельзя — там нужны миграции.

В проекте уже подключен NestJS Observe, но телеметрия не отправляется, пока приложение не связано командой:

```bash
npx @nestjs/observe link
```
# NESTJS-test-project
# NESTJS-test-project
# NESTJS-test-project
