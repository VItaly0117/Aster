"use client";
import { useEffect, useRef, useState } from "react";
export function MobileNavigation({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a, button, input, select, textarea")?.focus();
  }, [open]);

  function closeMenu({ restoreFocus = false } = {}) {
    // На десктопі панель завжди видима (md:flex), тож анімуємо закриття лише на телефоні.
    const animate = open && window.matchMedia("(max-width: 767px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate) setClosing(true);
    else setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => buttonRef.current?.focus());
  }

  return <div className="ml-auto md:flex-1">
    <button ref={buttonRef} type="button" className="rounded-full border border-line px-4 py-2 text-sm font-semibold md:hidden" aria-controls="site-menu" aria-expanded={open && !closing} onClick={() => (open ? closeMenu() : (setClosing(false), setOpen(true)))}>{open && !closing ? "✕ Close" : "☰ Menu"}</button>
    <div ref={menuRef} id="site-menu" onClick={event => { if ((event.target as HTMLElement).closest("a")) closeMenu(); }} onAnimationEnd={event => { if (closing && event.target === event.currentTarget) { setOpen(false); setClosing(false); } }} onKeyDown={event => { if (event.key === "Escape") closeMenu({ restoreFocus: true }); }} className={`${open ? (closing ? "menu-out flex" : "menu-pop flex") : "hidden"} absolute right-0 left-0 top-full z-40 flex-col gap-4 border-b bg-surface p-4 text-foreground shadow-sm md:static md:flex md:flex-row md:items-center md:justify-end md:border-0 md:p-0 md:shadow-none`}>
      {children}
    </div>
  </div>;
}
