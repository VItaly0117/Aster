# Модель данных (по ТЗ, раздел 21 + функциональные требования)

Базовый список таблиц взят из ТЗ дословно, детализирован по полям из остальных разделов ТЗ (карточка курса, урок, тест, сертификат, dashboard). Для упрощённого варианта часть таблиц можно объединять (так и сказано в ТЗ) — отмечено ниже.

## Таблицы

**users** — id, email (уникальный), password_hash, first_name, last_name, avatar_url (опц.), role_id, is_blocked, created_at.

**roles** — id, name (`guest` фактически не хранится как строка в БД — это неавторизованный доступ; `student`, `admin`).

**categories** — id, name, slug. Стартовый набор: IT, Програмування, Штучний інтелект, Data Science, Бізнес, Менеджмент, Маркетинг, Англійська мова, Особистий розвиток, Освіта, Професійний розвиток (можно сократить под масштаб).

**instructors** — id, full_name, bio, photo_url. (Можно объединить с `users`, если преподаватель = отдельная роль автора; ТЗ явно даёт отдельную сущность.)

**courses** — id, title, short_description, full_description, image_url, instructor_id, category_id, level (`beginner|intermediate|advanced`), duration_hours, price (0 = бесплатный), is_free (derived или явное поле), is_published, rating_avg, rating_count, students_count (derived или кэш), created_at (для сортировки «нові»), is_discounted + discount_price (для «курси зі знижкою»).

**modules** — id, course_id, title, order_index.

**lessons** — id, module_id, title, order_index, content_type (`video|text|presentation`), content_url_or_body.

**materials** — id, lesson_id, title, file_url/type. (Можно объединить с `lessons`, если у урока одно доп. поле «материалы» — упрощённый вариант.)

**tests** — id, module_id, title.

**questions** — id, test_id, text, allow_multiple (bool — одна или несколько правильных).

**answers** — id, question_id, text, is_correct.

**assignments** (практические задания, ТЗ раздел 14 — нет в списке таблиц ТЗ, но нужна) — id, lesson_id или module_id, task_text.
**assignment_submissions** — id, assignment_id, user_id, answer_text, status (`submitted|reviewed`), submitted_at.

**enrollments** — id, user_id, course_id, enrolled_at, status (`active|completed`), payment_status (для демо-оплаты, опционально).

**progress** — id, user_id, course_id, lesson_id (последний/по каждому уроку — решить: одна строка на пройденный урок, % считается агрегатом), completed_at.
Альтернатива проще для учебного проекта: таблица `lesson_completions` (user_id, lesson_id, completed_at), а `% прогресса` = completed/total считается на лету, отдельная таблица `progress` не нужна — на выбор Backend-разработчика.

**test_attempts** — id, user_id, test_id, correct_count, wrong_count, percent, passed_at.

**certificates** — id, user_id, course_id, certificate_number (уникальный), issued_at.

**reviews** (опционально) — id, user_id, course_id, rating (1–5 или 1–10), text, created_at.

**blog_posts** (опционально) — id, title, body, category, published_at, is_published.

## ER-связи (кратко)
- `users (1) — (N) enrollments (N) — (1) courses`
- `courses (1) — (N) modules (1) — (N) lessons`
- `modules (1) — (0..1) tests (1) — (N) questions (1) — (N) answers`
- `users (1) — (N) test_attempts (N) — (1) tests`
- `users (1) — (N) certificates (N) — (1) courses`
- `users (1) — (N) reviews (N) — (1) courses`
- `courses (N) — (1) categories`, `courses (N) — (1) instructors`

## Для минимальной версии проекта можно урезать
Убрать/отложить: `blog_posts`, `reviews`, `assignment_submissions` (если практические задания не делаем в MVP), `materials` (слить в `lessons`), детальную `progress` (считать на лету).
