# Публічний деплой: Vercel + Neon

Мета: працюючий сайт за посиланням для показу викладачеві й комісії. Застосунок на **Vercel**, база **PostgreSQL на Neon**.
Усе безкоштовно, потрібні два акаунти (Neon, Vercel) і доступ Vercel до репозиторію на GitHub.

## Що вже підготовлено в репозиторії

| Що | Де |
|---|---|
| Команда збірки: міграції лише в Production, потім `next build` | `package.json`, скрипт `build:vercel`; `vercel.json` |
| Регіон функцій: Франкфурт (`fra1`), ближче до бази в `eu-central-1` | `vercel.json` |
| Сид відмовляється працювати на віддаленій БД без власного сильного пароля адміна | `prisma/seed.ts`, `src/lib/seed-credentials.ts` |
| Збірка без БД проходить (сторінки з БД динамічні й ловлять помилки) | тому Preview-деплої не потребують бази |

## Крок 1. База даних (Neon)

1. Зареєструйтесь на neon.com і створіть проєкт: **Postgres 16**, регіон **Europe (Frankfurt) / eu-central-1**.
2. На панелі проєкту натисніть **Connect**, вимкніть перемикач **Connection pooling** і скопіюйте рядок
   `postgresql://…@ep-….eu-central-1.aws.neon.tech/neondb?sslmode=require`. Це **прямий** рядок: міграціям Prisma потрібні advisory-блокування, які не працюють через пулер.
3. Рядок містить пароль: нікому його не надсилайте й не комітьте. Він потрібен лише двічі нижче.

## Крок 2. Проєкт у Vercel

1. vercel.com → **Add New… → Project** → імпортуйте репозиторій `VItaly0117/prometheus-clone` (за потреби встановіть Vercel GitHub App для цього репозиторію).
2. Framework: **Next.js** (визначиться сам). Команда збірки береться з `vercel.json` (`npm run build:vercel`), нічого міняти не треба.
3. **Environment Variables** (тільки для середовища **Production**):

| Змінна | Значення |
|---|---|
| `DATABASE_URL` | прямий рядок із кроку 1 |
| `AUTH_SECRET` | випадковий секрет: `openssl rand -base64 32` |

   `AUTH_URL` не потрібен (Auth.js працює з `trustHost`). `NEXT_PUBLIC_SITE_URL` потрібна лише для власного домену
   (Vercel підставляє `VERCEL_URL` сам; значення читається **під час збірки**, тож задайте її до першого деплою).
   **Не додавайте `DATABASE_URL` у Preview**: гілки й PR збираються без бази, а міграції з Preview ніколи не торкнуться прод-даних.
4. Натисніть **Deploy**. У Production збірка спершу виконає `prisma migrate deploy` (створить таблиці), потім `next build`.

## Крок 3. Демо-дані

Виконується один раз, з вашого комп'ютера. Для віддаленої БД потрібен власний сильний пароль адміна (мінімум 12 символів,
не з README): без нього сид зупиниться з поясненням.

```bash
SEED_ADMIN_PASSWORD='<ваш сильний пароль>' DATABASE_URL='<рядок із Neon>' npm run db:seed
```

Створиться 12 курсів, відгуки, блог і акаунти. Студент `student@prometheus-clone.local` отримує демо-пароль `Student123!`:
це публічний акаунт для показу. Пароль адміна передайте викладачеві окремо (не в README й не в чаті групи).
Щоб змінити пароль студента, додайте `SEED_STUDENT_PASSWORD='…'`.

## Крок 4. Перевірка після деплою

```bash
curl -sI https://<ваш-домен>/ | grep -iE "^HTTP|content-security|strict-transport|x-frame"
curl -s https://<ваш-домен>/api/health
curl -s -o /dev/null -w "%{http_code}\n" https://<ваш-домен>/catalog
curl -s https://<ваш-домен>/sitemap.xml | grep -c "/courses/"
```

Очікувано: `{"status":"ok","checks":{"database":"up"}}` (503 і `degraded`, якщо немає зв'язку з БД), 200, заголовки безпеки (HSTS з'явиться завдяки https-адресі Vercel), у sitemap 11 курсів. Далі вручну: вхід студентом,
запис на безкоштовний курс, вхід адміном (`/admin`), сторінка `/api-docs.html`. Для заміру швидкості:
`npx lighthouse https://<ваш-домен>/catalog --only-categories=performance`.

## Власний сервер (VPS) і домен

Те саме без Vercel: Linux-сервер, Node 22, PostgreSQL 16+, Nginx або Caddy як зворотний проксі з HTTPS.

```bash
# Linux (на сервері)
git clone https://github.com/VItaly0117/prometheus-clone.git && cd prometheus-clone
npm ci
cat > .env <<'EOF'
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/aster?schema=public"
AUTH_SECRET="<openssl rand -base64 32>"
AUTH_URL="https://ваш-домен"
NEXT_PUBLIC_SITE_URL="https://ваш-домен"
EOF
npx prisma migrate deploy
SEED_ADMIN_PASSWORD='довгий-пароль-від-12-символів' npm run db:seed   # один раз
npm run build && npm start -- -p 3000                                  # краще під pm2 або systemd
```

Домен: A-запис на IP сервера, потім у Caddy `ваш-домен { reverse_proxy localhost:3000 }` (HTTPS видається автоматично).
Заголовки HSTS вмикаються самі, коли `AUTH_URL`/`NEXT_PUBLIC_SITE_URL` починаються з `https://`.

## Обмеження та ризики

- **Холодний старт.** Безкоштовна база Neon засинає після простою; перший запит після паузи займає кілька секунд. Перед показом відкрийте сайт заздалегідь.
- **Ліміт запитів** (захист від перебору паролів) зберігається в пам'яті кожного екземпляра функції: на Vercel він діє окремо на екземпляр.
- **Ліміти безкоштовних тарифів:** Neon: 1 ГБ на проєкт; Vercel Hobby: лише особисте некомерційне використання (для диплома підходить). Умови змінюються: перевіряйте перед деплоєм.
- **Зміна `AUTH_SECRET`** розлогінить усіх користувачів.
- **Резервні копії:** безкоштовний Neon дає лише коротке вікно відновлення; для важливих даних робіть `pg_dump`.

## Відкат

Vercel → Deployments → попередній успішний деплой → **Promote to Production**. Міграції Prisma додаються лише вперед:
для відкату схеми створюється нова міграція, а не скасування старої.
