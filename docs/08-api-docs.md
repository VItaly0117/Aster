# Документація API (OpenAPI / Swagger / Postman)

ТЗ, розділ 23, вимагає REST API, Postman і Swagger/OpenAPI. Тут усе три.

| Що | Де |
|---|---|
| Специфікація OpenAPI 3.0.3 | [`public/openapi.yaml`](../public/openapi.yaml) — у запущеному застосунку доступна як `/openapi.yaml` |
| Swagger UI | `/api-docs.html` у запущеному застосунку (сторінка підвантажує `swagger-ui-dist` з CDN, тож потрібен інтернет) |
| Postman-колекція | [`docs/postman-collection.json`](postman-collection.json) — Postman → Import |

## Як користуватися Postman-колекцією

1. Запустіть застосунок (`npm run dev`), змінна колекції `baseUrl` = `http://localhost:3000`.
2. Захищені ендпоінти чекають cookie сесії Auth.js (`authjs.session-token`). Найпростіше: увійти в браузері,
   скопіювати значення cookie з DevTools і вставити в Postman (Cookies → `localhost`).
   Або пройти вхід запитами: `GET /api/auth/csrf`, потім `POST /api/auth/callback/credentials`
   з тим самим cookie-jar — Postman збереже cookie сам.

## Як оновлювати

Правила такі:

- Додали або змінили `src/app/api/**/route.ts` — оновіть `public/openapi.yaml`.
  Тест `src/lib/openapi-docs.test.ts` **падає**, якщо будь-який `route.ts` (або його HTTP-метод) не описано
  у специфікації, якщо в специфікації лишився ендпоінт, якого вже немає в коді, якщо в операції немає
  `summary`/`tags`, якщо захищений ендпоінт не описує `401` і `security`, або якщо `{path-параметр}` не оголошено.
- Після змін у специфікації перегенеруйте колекцію: `npm run docs:postman`.

Маршрут `src/app/session-ended` і сторінки — не частина REST API, у специфікацію не входять.
