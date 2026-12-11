# Aster — платформа онлайн-курсів (дипломний проєкт)

Навчальний веб-застосунок для онлайн-навчання, аналогічний за структурою функціональних можливостей
платформі [Prometheus](https://prometheus.org.ua/). Створений за Технічним Завданням (ТЗ) дипломної роботи.
Бренд **Aster**, дизайн та інтерфейс — власні (англійською); логотип, графіка й контент оригінального Prometheus
не використовуються.

| | |
|---|---|
| **Демо** | <https://prometheus-clone.vercel.app> (Vercel + Neon, регіон Frankfurt) |
| **Перевірка сервісу** | <https://prometheus-clone.vercel.app/api/health> |
| **Документація API** | [Swagger UI](https://prometheus-clone.vercel.app/api-docs.html), [`openapi.yaml`](public/openapi.yaml), [Postman-колекція](docs/postman-collection.json) |
| **Макет у Figma (актуальний, V3)** | <https://www.figma.com/design/EFgjEQO3eLGXDBmlYCdhk8> |
| **Макет у Figma (V2)** | <https://www.figma.com/design/cNmYCZ44ErvBVuTTTX7LYR> |
| **UI-кіт** | `/ui-kit` у запущеному застосунку: токени, кнопки, поля, стани |

Файли Figma відкриваються за запрошенням власника; без доступу дивіться знімки екранів нижче.

![Головна сторінка Aster](docs/screenshots/app/home-1440.jpg)

## Що вміє застосунок

Повний навчальний сценарій: гість знаходить курс у каталозі, реєструється, записується на безкоштовний або платний
(демо-оплата) курс, проходить уроки, тести й практичні завдання, стежить за прогресом і отримує сертифікат,
який будь-хто може перевірити за номером. Окремо — блог, відгуки з рейтингом і рольова адмін-панель.

| Роль | Основні сценарії |
|---|---|
| Гість | Головна, каталог із пошуком і фільтрами, категорії, сторінка курсу, блог, «Our story», довідка, пошук ⌘K; реєстрація та вхід |
| Студент | Запис на курс, демо-оплата, уроки, практичні завдання, тести з результатом, прогрес і серія днів навчання, відгуки, профіль, сертифікати |
| Адміністратор | Статистика, користувачі та ролі, блокування, CRUD курсів (модулі, уроки, тести), категорій, викладачів і блогу, перевірка завдань, експорт CSV |

| Каталог | Кабінет студента | Адмін-панель |
|---|---|---|
| ![Каталог курсів](docs/screenshots/app/catalog-375.jpg) | ![Кабінет студента](docs/screenshots/app/dashboard-375.jpg) | ![Адмін-панель](docs/screenshots/app/admin-dashboard-375.jpg) |

| Темна тема | Результат тесту | Сертифікат |
|---|---|---|
| ![Головна в темній темі](docs/screenshots/app/home-dark-375.jpg) | ![Результат тесту](docs/screenshots/app/test-result-375.jpg) | ![Сертифікат](docs/screenshots/app/certificate-375.jpg) |

### Інтерфейс і анімації

- **Світла й темна тема** з перемиканням «хвилею» від кнопки (View Transitions API); вибір зберігається, тема
  ставиться до першого малювання, без спалаху світлої.
- **Перехід «картка → сторінка курсу»**: обкладинка й назва «перетікають» (React `<ViewTransition>`), шапка стоїть на місці.
- **Палітра пошуку ⌘K / Ctrl+K**: курси та сторінки, навігація стрілками, Enter відкриває.
- **Живий hero**: заголовок проявляється по словах, паралакс за курсором, сяйво на фоні.
- **Кабінет**: кільце прогресу, лічильники, серія днів навчання з вогником; **вручення сертифіката** після останнього
  уроку (3D-переворот, відблиск, печатка, конфеті).
- **«Our story»**: таймлайн, що домальовується під час прокрутки (CSS scroll-driven animations).
- Скелетони завантаження, смуга прогресу навігації, тости, анімовані меню й діалоги, спінер на кнопках відправки.

Усе на CSS і нативних API, без бібліотек анімацій. `prefers-reduced-motion` вимикає анімації глобально;
браузери без View Transitions чи scroll-timeline просто показують кінцевий стан.

## Стек

| Шар | Технологія |
|---|---|
| Фреймворк | Next.js 16.3 (App Router, Turbopack), React 19.2, TypeScript 5 |
| Стилі | Tailwind CSS v4, дизайн-токени в `src/app/globals.css` ([docs/13-design-tokens.md](docs/13-design-tokens.md)), шрифти Inter і Montserrat Alternates, іконки lucide-react |
| Дані | PostgreSQL 16, Prisma 6.19 (18 моделей, міграції в `prisma/migrations`) |
| Автентифікація | Auth.js v5 (Credentials, JWT-сесія), bcrypt, ролі STUDENT / ADMIN |
| Валідація | Zod 4 |
| Тести | Vitest (unit), Playwright (e2e на production-збірці) |
| Інфраструктура | GitHub Actions CI, Vercel (хостинг), Neon (PostgreSQL) |

Обґрунтування вибору — [docs/04-stack-decision.md](docs/04-stack-decision.md).

## Швидкий старт

```bash
nvm use                 # Node 22 (файл .nvmrc)
npm install             # заодно генерує Prisma Client (postinstall)
cp .env.example .env    # DATABASE_URL уже збігається з docker-compose.yml; змініть AUTH_SECRET;
                        # AUTH_URL — адреса, на якій відкриваєте сайт (без неї не працює «Log out» по http)
npm run db:up           # локальна PostgreSQL у Docker (інші варіанти — нижче)
npm run db:deploy       # застосувати міграції
npm run db:seed         # демо-дані: 20 курсів, 11 категорій, 6 викладачів, тести, блог, відгуки, користувачі
npm run dev             # http://localhost:3000
```

Тестові акаунти після `db:seed` (лише локально; на демо-сервері в адміна інший пароль):
- `admin@prometheus-clone.local` / `Admin123!`
- `student@prometheus-clone.local` / `Student123!`

## Архітектура

```mermaid
flowchart LR
    Browser[Браузер] --> Proxy[proxy.ts: сесія та ролі]
    Proxy --> Next[Next.js 16 App Router]
    Next --> RSC[Server Components]
    Next --> Actions[Server Actions]
    Next --> Routes[Route handlers /api]
    Next --> Auth[Auth.js v5]
    RSC --> Logic[src/lib: чиста бізнес-логіка]
    Actions --> Logic
    Routes --> Logic
    RSC --> Data[src/lib/*-data.ts: доступ до даних]
    Actions --> Data
    Routes --> Data
    Data --> Prisma[Prisma 6]
    Auth --> Prisma
    Prisma --> Postgres[(PostgreSQL)]
```

Сторінки й обробники тонкі: перевіряють сесію та права, валідовують вхід, викликають функції домену й формують
відповідь. Правила фільтрації, оцінювання, прогресу, доступу, запису й валідації — у чистих модулях `src/lib`, які
тестуються Vitest без браузера й бази. Доступ до БД зібраний у `src/lib/*-data.ts`, без правил предметної області.
`proxy.ts` робить раннє розмежування маршрутів за роллю з JWT; другий рівень — guard'и в кожному захищеному
`route.ts` і server action.

Детально: [docs/16-backend-architecture.md](docs/16-backend-architecture.md), ER-діаграма —
[docs/09-er-diagram.md](docs/09-er-diagram.md).

### Безпека

- Content Security Policy, HSTS, `X-Frame-Options`, `nosniff`, Referrer-Policy (`src/lib/security-headers.ts`);
  e2e-сценарій перевіряє, що сторінки не порушують CSP.
- Rate limit на вхід, реєстрацію, скидання пароля, запис на курс, тести, завдання, відгуки й профіль
  (`src/lib/rate-limiters.ts`).
- Відповіді API тестів ніколи не містять правильних варіантів; заблокований користувач втрачає сесію на наступному запиті.
- Сид на віддаленій БД не запуститься з публічним паролем адміна з цього README.

## Документація проєкту

| Файл | Зміст |
|---|---|
| [`docs/06-tz-full-text.md`](docs/06-tz-full-text.md) | Повний текст ТЗ |
| [`docs/05-tz-requirements.md`](docs/05-tz-requirements.md) | ТЗ → чек-лист вимог, статус MVP / опційно |
| [`docs/11-tz-compliance.md`](docs/11-tz-compliance.md) | Відповідність реалізації ТЗ |
| [`docs/04-stack-decision.md`](docs/04-stack-decision.md) | Обраний стек і чому |
| [`docs/02-data-model.md`](docs/02-data-model.md), [`docs/09-er-diagram.md`](docs/09-er-diagram.md) | Модель даних і ER-діаграма |
| [`docs/16-backend-architecture.md`](docs/16-backend-architecture.md) | Шари, доступ, транзакції |
| [`docs/08-api-docs.md`](docs/08-api-docs.md) | OpenAPI, Swagger UI, Postman |
| [`docs/10-test-plan.md`](docs/10-test-plan.md) | Тест-план: unit, e2e, ручні сценарії |
| [`docs/13-design-tokens.md`](docs/13-design-tokens.md) | Дизайн-токени й теми |
| [`docs/14-performance.md`](docs/14-performance.md) | Продуктивність |
| [`docs/15-deploy.md`](docs/15-deploy.md) | Деплой Vercel + Neon, перевірки, відкат |
| [`docs/12-demo-script.md`](docs/12-demo-script.md) | Сценарій демонстрації на захисті |
| [`docs/07-task-backlog.md`](docs/07-task-backlog.md) | Беклог — 20 епіків |
| [`docs/00-knowledge-base.md`](docs/00-knowledge-base.md) | Аналіз оригінального Prometheus (довідково) |

## Знімки екранів

Повний набір desktop (1440 px) і mobile (375 px) знімків, зокрема темна тема й «Our story», — у
[`docs/screenshots/app/`](docs/screenshots/app). Перезняти на запущеному застосунку (краще на production-збірці):

```bash
SCREENSHOT_BASE_URL=http://127.0.0.1:3000 node scripts/screenshots.mjs
```

Скрипт очікує застосовані міграції, seed-дані та Playwright Chromium (`npx playwright install chromium`);
шлях до системного Chrome можна передати через `SCREENSHOT_BROWSER_PATH`. Знімки робляться з
`prefers-reduced-motion`, щоб анімації не потрапляли в кадр.

## Локальна база даних

Потрібна PostgreSQL. Три способи, `DATABASE_URL` у `.env` підставляється відповідно:

1. **Docker (рекомендовано).** `npm run db:up` піднімає `postgres:16` з `docker-compose.yml`; логін, пароль і назва БД
   збігаються з `.env.example`. Зупинити: `npm run db:down`. Дані лежать у томі `pgdata`; повністю скинути: `docker compose down -v`.
2. **Без Docker: `prisma dev`.** Локальна PostgreSQL від самого Prisma: `npx prisma dev` (у фоні: `--detach --name dev`).
   Вона приймає **одне з'єднання за раз** і не підтримує prepared statements, тому в рядок підключення обов'язково додайте
   `connection_limit=1&pgbouncer=true`:
   `DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable&connection_limit=1&pool_timeout=60&pgbouncer=true"`
   (порт дивіться у виводі команди).
3. **Хмара:** Neon або Supabase — вставте їхній рядок підключення.

Міграції й схема:

| Команда | Коли |
|---|---|
| `npm run db:deploy` (`prisma migrate deploy`) | застосувати наявні міграції з `prisma/migrations` — для нової БД, CI, прод |
| `npm run db:migrate` (`prisma migrate dev`) | ви змінили `prisma/schema.prisma` — створює нову міграцію; **закомітьте її** |
| `npm run db:push` | лише для швидких експериментів: міграцію не створює, тому CI (перевірка розбіжності схеми) впаде |

## Скрипти

```bash
npm run dev           # dev-сервер
npm run build         # прод-збірка
npm run lint          # ESLint
npm test              # Vitest
npm run test:e2e      # Playwright: next build + next start на окремій БД (див. «E2E-тести» нижче)
npm run docs:postman  # перегенерувати Postman-колекцію з public/openapi.yaml
npm run db:studio     # Prisma Studio — переглянути дані в БД
npm run db:generate   # перегенерувати Prisma Client (якщо postinstall його пропустив)
```

## Тести й CI

- **Unit:** 79 файлів, 776 тестів Vitest — правила домену, валідація, доступ, пошук, сід, відповідність
  `openapi.yaml` коду (тест падає, якщо `route.ts` не описаний у специфікації).
- **E2E:** 14 файлів сценаріїв Playwright на production-збірці: від реєстрації до сертифіката, демо-оплата,
  адмін-потоки, блокування, мобільна верстка, CSP, health, палітра пошуку. Перелік — [docs/10-test-plan.md](docs/10-test-plan.md).

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) на кожен push у `main` і кожен pull request:

- **checks:** `lint` → `test` → `build` → `tsc --noEmit` (tsc іде після збірки: Next.js генерує типи маршрутів під час `build`).
- **database:** на порожній PostgreSQL застосовує всі міграції, падає, якщо `schema.prisma` містить зміни без міграції
  (`prisma migrate diff --exit-code`), і запускає `db:seed`.
- **e2e:** сценарії Playwright (Chromium) на production-збірці та окремій БД `prometheus_e2e`;
  при падінні — артефакт `playwright-report` (HTML-звіт, скриншоти, trace).

Те саме локально: `npm run lint && npm test && npm run build && npx tsc --noEmit -p tsconfig.json`.

### E2E-тести

```bash
createdb prometheus_e2e                       # або будь-яка БД, у назві якої є "e2e" чи "test"
DATABASE_URL="postgresql://.../prometheus_e2e?schema=public" npm run test:e2e
```

`e2e/global-setup.ts` сам застосовує міграції й seed і **відмовляється** працювати з БД без "e2e"/"test" у назві —
сценарії створюють користувачів і курси. Сервер стартує на порту `E2E_PORT` (за замовчуванням 3100);
якщо Chromium для Playwright ще не встановлено — `npx playwright install chromium`.

## Деплой (Vercel + Neon)

Повна інструкція з перевірками й відкатом: [docs/15-deploy.md](docs/15-deploy.md). Коротко:

1. **Neon:** проєкт Postgres 16 у регіоні Frankfurt, скопіюйте рядок підключення.
2. **Vercel:** Import Project з GitHub; команду збірки (`npm run build:vercel`) і регіон бере `vercel.json`.
   Змінні лише для **Production**: `DATABASE_URL` і `AUTH_SECRET` (`openssl rand -base64 32`). У Preview базу не підключайте:
   гілки збираються без неї, а міграції виконуються лише в Production.
   `build:vercel` запускає `prisma migrate deploy` через **прямий** хост Neon (прибирає `-pooler` з адреси):
   через pooler міграції падають на advisory lock (P1002).
3. **Демо-дані** (один раз, з вашого комп'ютера):
   `SEED_ADMIN_PASSWORD='<сильний пароль, мінімум 12 символів>' DATABASE_URL='<рядок із Neon>' npm run db:seed`.

## Структура

```
src/app/                       — сторінки й route handlers (App Router)
  page.tsx                     — головна (hero, пошук курсу, добірки, відгуки)
  catalog/, categories/        — каталог із пошуком і фільтрами, категорії
  courses/[courseId]/          — сторінка курсу, запис, демо-оплата, відгуки, схожі курси
    lessons/[lessonId]/        — урок, матеріали, практичне завдання, «Complete lesson»
    modules/[moduleId]/test/   — тест модуля з діалогом результату
  dashboard/, dashboard/profile/ — кабінет студента, вручення сертифіката, профіль
  certificates/[number]/       — публічна перевірка сертифіката
  blog/, about/, help/         — блог, «Our story», довідка
  login/, register/, forgot-password/, reset-password/, session-ended/ — автентифікація
  admin/**                     — адмін-панель: статистика, користувачі, курси, категорії, викладачі, завдання, блог
  ui-kit/                      — UI-кіт
  api/**                       — REST: register, password-reset, enroll, lessons, tests, assignments,
                                 admin (експорт CSV), health, search-index; auth/[...nextauth] — Auth.js
src/components/                — шапка, футер, картка курсу, палітра пошуку, тема, тости, анімації; ui/ — базові елементи
src/lib/                       — чиста логіка (*.ts + *.test.ts) і доступ до даних (*-data.ts)
src/auth.ts, src/auth.config.ts — Auth.js (роль у JWT → session.user.role)
src/proxy.ts                   — доступ за ролями (/dashboard — будь-який вхід, /admin — ADMIN)
prisma/schema.prisma           — модель даних; prisma/seed.ts + seed-data.ts — демо-дані
public/openapi.yaml            — специфікація API; public/api-docs.html — Swagger UI
e2e/                           — сценарії Playwright; scripts/ — знімки екранів, Postman
```

## Команда

2 програмісти (розподіл — [`docs/07-task-backlog.md`](docs/07-task-backlog.md), розділ 3) + 4 дизайнери
(макети в Figma, посилання вгорі). Частина задач (Блог, Рейтинг і відгуки, Статистика адміна, Категорії) виділена
як самодостатня для делегування третьому учаснику.
