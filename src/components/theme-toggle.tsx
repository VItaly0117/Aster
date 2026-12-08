"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

// Тема живе в класі .dark на <html>; початковий стан ставить public/theme-init.js до малювання.
// Іконки перемикає CSS (dark:), а не стан: інакше розмітка сервера й клієнта розійдеться.
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    // Читаємо клас після монтування: на сервері теми немає, тож початковий стан змінюється лише тут.
    const frame = requestAnimationFrame(() => setDark(document.documentElement.classList.contains("dark")));
    return () => cancelAnimationFrame(frame);
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("aster-theme", next ? "dark" : "light");
    } catch {
      // Сховище недоступне (приватний режим): тема діє до перезавантаження.
    }
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      className="flex size-9 items-center justify-center rounded-full text-foreground hover:bg-brand-soft hover:text-brand"
    >
      <Moon className="size-5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" aria-hidden="true" />
    </button>
  );
}
