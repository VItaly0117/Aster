"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { THEME_STORAGE_KEY } from "@/lib/theme-init";

// Тема живе в класі .dark на <html>; початковий стан ставить src/lib/theme-init.ts до малювання.
// Іконки перемикає CSS (dark:), а не стан: інакше розмітка сервера й клієнта розійдеться.
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    // Читаємо клас після монтування: на сервері теми немає, тож початковий стан змінюється лише тут.
    const frame = requestAnimationFrame(() => setDark(document.documentElement.classList.contains("dark")));
    return () => cancelAnimationFrame(frame);
  }, []);

  function applyTheme(next: boolean) {
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Сховище недоступне (приватний режим): тема діє до перезавантаження.
    }
    // flushSync: знімок «після» у View Transition має вже містити новий aria-pressed.
    flushSync(() => setDark(next));
  }

  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Хвиля як у Telegram: нова тема розходиться колом від кнопки (View Transitions API).
    if (typeof document.startViewTransition === "function" && !reduced) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      // Клас обмежує CSS хвилі саме цим переходом: навігація між сторінками лишає свій кросфейд.
      root.classList.add("theme-wave");
      const transition = document.startViewTransition(() => applyTheme(next));
      transition.finished.finally(() => root.classList.remove("theme-wave"));
      transition.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 550, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
          );
        })
        .catch(() => {
          // Перехід скасовано (наприклад, інший уже йде): тема все одно застосована.
        });
      return;
    }

    // Запасний шлях: плавна зміна кольорів без хвилі.
    root.classList.add("theme-transition");
    applyTheme(next);
    window.setTimeout(() => root.classList.remove("theme-transition"), 350);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors active:scale-90 hover:bg-brand-soft hover:text-brand"
    >
      <Moon className="theme-icon size-5 dark:hidden" aria-hidden="true" />
      <Sun className="theme-icon hidden size-5 dark:block" aria-hidden="true" />
    </button>
  );
}
