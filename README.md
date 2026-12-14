# RPS frontend

Веб-клиент учебного сервиса записи на СТО (RPS). SPA на React: клиент
записывается на услуги, механик ведет заказ-наряды, менеджер управляет
каталогом, записями, загрузкой и счетами. Общается с backend REST API по JWT.

<p align="left">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black&style=flat-square" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white&style=flat-square" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=flat-square" alt="Vite" />
  <img src="https://img.shields.io/badge/Mantine-9-339AF0?style=flat-square" alt="Mantine" />
  <img src="https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white&style=flat-square" alt="React Router" />
  <img src="https://img.shields.io/badge/TanStack%20Query-5-FF4155?logo=reactquery&style=flat-square" alt="TanStack Query" />
  <img src="https://img.shields.io/badge/Axios-API-5A29E4?logo=axios&logoColor=white&style=flat-square" alt="Axios" />
  <img src="https://img.shields.io/badge/Tabler%20Icons-Icons-1C7ED6?logo=tabler&style=flat-square" alt="Tabler Icons" />
  <img src="https://img.shields.io/badge/ESLint%20%2B%20Prettier-ready-4B32C3?style=flat-square" alt="Lint" />
</p>

<p align="left">
  <img src="https://img.shields.io/badge/status-MVP-green?style=flat-square" alt="Status" />
  <img src="https://img.shields.io/badge/platform-web-blue?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/theme-Fog%20%26%20Clay-7a9eb5?style=flat-square" alt="Theme" />
  <img src="https://img.shields.io/badge/roles-client%20%7C%20mechanic%20%7C%20manager-informational?style=flat-square" alt="Roles" />
</p>

## Стек

| Слой    | Решение                      | Зачем                                  |
| ------- | ---------------------------- | -------------------------------------- |
| UI      | React 19 + TypeScript 6      | основа приложения                      |
| Сборка  | Vite 8                       | dev-сервер с proxy к API и прод-бандл  |
| UI kit  | Mantine 9                    | компоненты, тема, формы, адаптив       |
| Роутинг | React Router 7               | маршруты и role guards                 |
| Данные  | TanStack Query 5             | кэш и мутации                          |
| HTTP    | Axios                        | JWT-интерцепторы                       |
| Иконки  | Tabler Icons (через Mantine) | единый набор иконок                    |
| Стили   | CSS Modules + design tokens  | палитра Fog & Clay без разъезда цветов |
| Тесты   | Vitest                       | unit-тесты утилит                      |

## Роли и экраны

### Client

| Экран         | Путь            | API                                              |
| ------------- | --------------- | ------------------------------------------------ |
| Регистрация   | `/register`     | `POST /auth/register`                            |
| Вход          | `/login`        | `POST /auth/login`                               |
| Профиль       | `/profile`      | `GET/PATCH /users/me`                            |
| Гараж         | `/garage`       | `GET/POST /users/me/vehicles`                    |
| Каталог услуг | `/services`     | `GET /services`                                  |
| Новая запись  | `/bookings/new` | `GET /booking-slots`, `POST /bookings`           |
| Мои записи    | `/bookings`     | `GET /bookings/me`, `POST /bookings/{id}/cancel` |
| Счета         | `/invoices`     | `GET /invoices/me`                               |

### Mechanic

| Экран         | Путь                    | API                                         |
| ------------- | ----------------------- | ------------------------------------------- |
| Мои работы    | `/mechanic/work-orders` | `GET /mechanic/work-orders?date=`           |
| Начать работу | кнопка на карточке      | `PATCH /mechanic/work-orders/{id}/start`    |
| Завершить     | кнопка «Готово»         | `PATCH /mechanic/work-orders/{id}/complete` |

Статусы заказ-наряда: `scheduled` → `in_progress` → `done`.

### Manager

| Экран         | Путь                | API                                                                 |
| ------------- | ------------------- | ------------------------------------------------------------------- |
| Каталог       | `/manager/services` | `GET/POST/PATCH/DELETE /manager/services`                           |
| Записи        | `/manager/bookings` | `GET /manager/bookings`, `PATCH .../confirm`, `PATCH .../mechanic`  |
| Счет в записи | блок на карточке    | поле `invoice` в bookings; `PATCH /manager/invoices/{id}/mark-paid` |
| Загрузка дня  | `/manager/workload` | `GET /manager/workload?date=`                                       |

Также: текущая учетка и роль из `GET /auth/me`, светлая/темная тема, адаптивный кабинет.

## Запуск

Нужны Node.js 22+ и запущенный backend на `http://127.0.0.1:8000`
([RPS_backend](https://github.com/1378-TRPO/RPS_backend)).

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

- Frontend: http://127.0.0.1:5173
- Backend Swagger: http://127.0.0.1:8000/docs

В `.env` поле `VITE_API_BASE_URL` можно оставить пустым: в dev Vite проксирует
`/auth`, `/users`, `/services`, `/manager`, `/bookings`, `/booking-slots`,
`/mechanic`, `/invoices`, `/health` на backend. Для SPA-маршрутов с теми же
префиксами (`/services`, `/manager/*`, `/bookings/*`, `/mechanic/*`, `/invoices`)
в `vite.config.ts` стоит `bypass` на `text/html`, чтобы F5 не уходил в JSON API.

Часовой пояс СТО в UI: `Europe/Moscow` (даты слотов, работ и загрузки).

## Команды

```powershell
npm run dev
npm run build
npm run preview
npm run typecheck
npm run lint
npm run format
npm test
npm run check
```

`npm run check` = typecheck + lint + format:check + tests.

## Архитектура

```
src/
  pages/        экраны по маршрутам (+ *.module.css)
  layout/       AppShell, role guards, навигация
  components/   переиспользуемые UI-блоки
  services/     HTTP-транспорт (Axios)
  queries/      TanStack Query keys и hooks
  theme/        токены Fog & Clay + Mantine theme
  types/        типы API
  utils/        форматы, валидация, storage
```

Порядок провайдеров: `QueryClientProvider` → `ThemeProvider` → `MantineProvider` → `BrowserRouter`.

Доступ по ролям: `ClientOnlyRoute`, `MechanicOnlyRoute`, `ManagerOnlyRoute`
внутри `ProtectedRoute`.

## Тема Fog & Clay

Единая пастельная палитра в `src/theme/tokens.css`. Mantine theme зеркалит те же
цвета (`mist` / `clay`). Новые экраны берут цвета только из токенов или темы,
без произвольных hex в компонентах.

## Agile и Git

Доска frontend: https://github.com/orgs/1378-TRPO/projects/4

| Правило | Как                                                                    |
| ------- | ---------------------------------------------------------------------- |
| Ветки   | `feature/N.N-short-name`, `fix/...`, `chore/...` от актуального `main` |
| Коммиты | `feat(scope):`, `fix(scope):`, `chore:`                                |
| PR      | шаблон `.github/pull_request_template.md`, детали часто в `docs/pr/`   |
| Статусы | Todo → In Progress → Pending (причина ожидания) → Done                 |

Описания PR по задачам лежат в `docs/pr/` (auth, гараж, каталог, записи,
работы механика, биллинг, загрузка менеджера).

## Docker

Пока не подключен. Локально frontend через Vite, backend отдельно.
