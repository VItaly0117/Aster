# Промпт для Gemini: допилить Aster V2

Скопируй блок ниже целиком в Gemini (Antigravity / agy), открыв папку `~/prom-aster` на ветке `feature/aster-v2`.

---

Ты дорабатываешь фронтенд учебного проекта Aster (Next.js 16, TypeScript, Tailwind v4, Prisma). Перед любой правкой прочитай `AGENTS.md` и нужные страницы в `node_modules/next/dist/docs/`: этот Next.js отличается от того, что ты знаешь.

## Цель
Привести оставшиеся экраны к макету Figma V2 «точь в точь» (светлая и тёмная тема, Desktop 1440 / Tablet / Mobile). Уже сделано: токены тем и шрифт Montserrat Alternates (`src/app/globals.css`, `src/app/layout.tsx`), переключатель темы, главная, каталог, страница курса, фото в `public/images/aster/`.

## Что осталось
1. **Кабинет** `src/app/dashboard/page.tsx`: слева карточка профиля (аватар, имя, подпись) с навигацией «My learning / Certificates / Profile & settings» и блоком «Here to help you grow»; справа «Welcome back, {имя}.» (синий заголовок), три карточки статистики, блок «Pick up where you left off», вкладки «Enrolled / Completed», карточки курсов с прогресс-баром. Общую боковую колонку вынести в `src/app/dashboard/layout.tsx`, чтобы её использовал и профиль.
2. **Профиль** `src/app/dashboard/profile/page.tsx` и `profile-forms.tsx`: та же левая колонка, формы в карточках.
3. **Шапка вошедшего пользователя** `src/components/site-header.tsx`: вместо имени и кнопки «Log out» иконки поиска и колокольчика и аватар (`user.avatarUrl`) с меню; «Log out» оставить доступным внутри меню (e2e ищет кнопку `Log out` внутри `banner`, см. `e2e/helpers/ui.ts`).
4. **Модалка результата теста** `src/app/courses/[courseId]/modules/[moduleId]/test/quiz-form.tsx`: «Look at you, moving forward.», 80%, 4/5, блок «One idea to revisit», кнопка «Continue to assignment».
5. **Планшет и мобильная версия** всех страниц выше (брейкпоинты Tailwind, без горизонтальной прокрутки на 390 px).
6. Экранов без макета (вход, регистрация, блог, категории, оплата, урок, сертификат, админка) отдельных макетов нет: достаточно, чтобы они корректно выглядели в обеих темах.

## Откуда брать информацию
- **Макет:** Figma `https://www.figma.com/design/cNmYCZ44ErvBVuTTTX7LYR/Untitled--Copy-?node-id=0-1` (файл V2). Фреймы по экрану (node-id): кабинет светлая `4-1608`, тёмная `4-4190`; профиль `4-1980` / `4-4562`; модалка теста `62-306` / `62-521`; планшет и мобильные версии перечислены в сообщении пользователя. Если у тебя нет доступа к Figma, попроси пользователя прислать скриншоты этих фреймов, а не угадывай.
- **Цвета и стили:** только через семантические токены из `src/app/globals.css` (`bg-surface`, `bg-brand-fill`, `text-brand`, `border-line`, `text-muted`...). Сырые классы палитры Tailwind запрещает тест `src/lib/design-tokens.test.ts`. Заливка кнопок это `bg-brand-fill`, а не `bg-brand` (в тёмной теме `brand` светлый, под текст).
- **Готовые примеры стиля:** `src/app/page.tsx` (главная), `src/app/catalog/page.tsx`, `src/app/courses/[courseId]/page.tsx`, компоненты `src/components/ui/page.tsx`, `src/components/course-tile.tsx`, кнопки `src/lib/ui-variants.ts`, поля `src/lib/field-styles.ts`.
- **Данные:** только из БД через существующие функции (`src/lib/dashboard-data.ts` и т.п.), выдуманные цифры из макета («12.5 h», имена) на сайт не переносить.
- **Фото:** брать из `public/images/aster/`, в БД они прописаны в `prisma/seed-data.ts` (`COURSE_IMAGES`, `INSTRUCTOR_PHOTOS`, `STUDENT_AVATAR`).

## Правила
- Весь текст интерфейса на английском, комментарии в коде на украинском, только про неочевидное.
- Не ломай доступность: у иконочных кнопок `aria-label`, контраст AA в обеих темах, `prefers-reduced-motion` уважается.
- Не трогай `.env`, секреты, `prisma/schema.prisma`.
- Не коммить и не пушь: оставь изменения в рабочей папке, коммитит пользователь.

## Как проверить (обязательно перед отчётом)
```bash
npx tsc --noEmit
npx eslint src
npx vitest run
```
Затем `npm run dev -p 3200`, открой страницы в светлой и тёмной теме на 1440 и 390 px и сравни со скриншотами макета. В отчёте перечисли файлы, которые изменил, и что осталось неточным.
