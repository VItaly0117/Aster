"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Мобільне меню шапки (< 768 px). Закривається кнопкою, тапом повз меню (затемнений фон), Esc,
// переходом на іншу сторінку і розширенням екрана до десктопа. Поки відкрите — сторінка не прокручується.
export function MobileNavigation({ children }: { children: React.ReactNode }) {
  const currentPathname = usePathname();
  const [pathname, setPathname] = useState(currentPathname);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Нова сторінка — меню закрите. Стан скидаємо під час рендеру, а не в ефекті: без кадру зі старим меню.
  if (currentPathname !== pathname) {
    setPathname(currentPathname);
    setOpen(false);
    setClosing(false);
  }

  function closeMenu({ restoreFocus = false } = {}) {
    // На десктопі панель завжди видима (md:flex), тож анімуємо закриття лише на телефоні.
    const animate = open && window.matchMedia("(max-width: 767px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate) setClosing(true);
    else setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => buttonRef.current?.focus());
  }

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a, button, input, select, textarea")?.focus();

    const desktop = window.matchMedia("(min-width: 768px)");
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu({ restoreFocus: true });
    }
    function onDesktop(event: MediaQueryListEvent) {
      if (event.matches) {
        setOpen(false);
        setClosing(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    // Блокуємо прокрутку лише на телефоні: на десктопі «відкритого» стану фактично немає.
    const previousOverflow = document.body.style.overflow;
    if (!desktop.matches) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
      document.body.style.overflow = previousOverflow;
    };
    // closeMenu залежить лише від open, а він і є залежністю ефекту.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return <div className="ml-auto md:flex-1">
    <button ref={buttonRef} type="button" className="rounded-full border border-line px-4 py-2 text-sm font-semibold md:hidden" aria-controls="site-menu" aria-expanded={open && !closing} onClick={() => (open ? closeMenu() : (setClosing(false), setOpen(true)))}>{open && !closing ? "✕ Close" : "☰ Menu"}</button>
    {open && (
      // Фон під меню: затемнює сторінку й закриває меню тапом. z-[-1] усередині шапки малює його під
      // її власним фоном: шапка лишається яскравою, затемнюється лише сторінка.
      <div
        aria-hidden="true"
        onClick={() => closeMenu()}
        className={`${closing ? "fade-out" : "fade-in"} fixed inset-0 z-[-1] bg-night/45 backdrop-blur-[2px] md:hidden`}
      />
    )}
    <div ref={menuRef} id="site-menu" onClick={event => { if ((event.target as HTMLElement).closest("a")) closeMenu(); }} onAnimationEnd={event => { if (closing && event.target === event.currentTarget) { setOpen(false); setClosing(false); } }} className={`${open ? (closing ? "menu-out flex" : "menu-pop flex") : "hidden"} absolute right-0 left-0 top-full z-40 flex-col gap-4 border-b bg-surface p-4 text-foreground shadow-sm md:static md:flex md:flex-row md:items-center md:justify-end md:border-0 md:p-0 md:shadow-none`}>
      {children}
    </div>
  </div>;
}
