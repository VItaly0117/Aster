# Дизайн-токени та UI-kit

Мета: коли дизайнери змінять макети, застосування нового вигляду має бути **зміною значень в одному місці**, а не правкою сотень класів.

## Де що лежить

| Що | Де |
|---|---|
| Значення токенів (кольори, радіуси) | `src/app/globals.css`, блок `@theme` |
| Побудова класів кнопок, повідомлень, бейджів | `src/lib/ui-variants.ts` (чисті функції з тестами) |
| Список сторінок пагінації | `src/lib/pagination-items.ts` |
| Компоненти | `src/components/ui/`: `Button`, `ButtonLink`, `Alert`, `Badge`, `Card`, `ProgressBar`, `EmptyState`, `Pagination`; поле форми — `src/components/form-field.tsx` |
| Живий каталог усього вище | сторінка `/ui-kit` (не індексується пошуковиками) |
| Страж від повернення «сирих» класів | `src/lib/design-tokens.test.ts` |

## Токени

| Токен | Для чого | Класи |
|---|---|---|
| `brand`, `brand-strong`, `brand-soft` | акцент: кнопки, посилання, активні елементи | `bg-brand`, `text-brand`, `hover:bg-brand-strong`, `bg-brand-soft` |
| `muted`, `muted-strong` | приглушений та допоміжний текст | `text-muted`, `text-muted-strong` |
| `surface-muted` | тло панелей, hover | `bg-surface-muted` |
| `line-soft`, `line`, `line-strong` | межі й розділювачі | `border-line`, `divide-line`, `border-line-strong` |
| `danger`, `danger-soft`, `danger-line` | помилка | `text-danger`, `bg-danger-soft`, `border-danger-line` |
| `success`, `success-soft` | успіх | `text-success`, `bg-success-soft` |
| `warning`, `warning-soft` | попередження | `text-warning`, `bg-warning-soft` |
| `star` | зірки рейтингу (декоративні; поруч завжди число) | `text-star` |
| `night`, `night-muted` | темна поверхня (футер) і текст на ній | `bg-night`, `text-night-muted` |
| `radius-control`, `radius-card`, `radius-panel` | радіуси полів / карток / великих зображень і панелей. Кнопки, бейджі, чипи: `rounded-full` | `rounded-control`, `rounded-card`, `rounded-panel` |
| `shadow-card`, `shadow-float` | тінь картки / плаваючого елемента | `shadow-card`, `shadow-float` |

Колір основного тексту й фону сторінки задають змінні `--foreground` і `--background` у тому ж файлі.

## Як застосувати новий дизайн

1. Змініть значення в `@theme` (`globals.css`). Колір можна задати будь-яким форматом CSS (hex, `oklch`, `rgb`).
2. Відкрийте `/ui-kit` і перевірте, що всі компоненти виглядають правильно.
3. Запустіть `npm test`: тест-страж упаде, якщо хтось повернув «сирий» клас (`text-blue-600` замість `text-brand`).
4. Перевірте контраст тексту (WCAG AA, 4,5:1): приглушені кольори на білому фоні найчастіше його втрачають.

Шрифти: `--font-sans` (Inter, текст і інтерфейс), `--font-serif` (Lora, заголовки: клас `font-serif`), `--font-mono`; підключені в `src/app/layout.tsx` через `next/font` **з підмножиною cyrillic** (без неї українські літери рендеряться системним шрифтом).

## Макет Aster (Figma)

Значення токенів взяті з макета «Aster · Home · Desktop» (файл Figma дизайнерів): акцент `#2356d8`, фон `#f8f9fa`, текст `#1e2229`, приглушений `#687484`, межі `#e3e8ef`, футер `#152b4a`. Відхилення від макета тільки одне: зелений текст `success` темніший (`#1f7a60` замість `#238167`), бо на світло-зеленому фоні сповіщень макетний колір дає контраст 4,21:1 (< 4,5:1, WCAG AA).

## Правила для розробників

- Нові кольори: спершу токен у `@theme`, потім клас. Не використовуйте напряму `blue-600`, `neutral-500`, `slate-*` для кольорів, які мають токен.
- Не ставте на один елемент два класи одного виду без префікса (два `border-*` кольори, два `bg-*`): переможця визначає порядок у згенерованому CSS, а не порядок у `class`. Для кнопок і повідомлень користуйтесь `buttonClassName` / `alertClassName`.
- Нова спільна деталь інтерфейсу: компонент у `src/components/ui/`, логіка варіантів у `src/lib/ui-variants.ts` із тестом, приклад на `/ui-kit`.

## Тема

Інтерфейс спроєктовано лише під світлу тему (`color-scheme: light`). Автоперемикання на темну з шаблону Next.js вимкнено, бо давало нечитабельний контраст. Темну тему варто додавати разом із дизайнерами: це другий набір значень тих самих токенів.
