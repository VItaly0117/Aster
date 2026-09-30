"use client";
import { useState } from "react";
export function MobileNavigation({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <div className="ml-auto md:flex-1">
    <button type="button" className="rounded border px-3 py-2 md:hidden" aria-controls="site-menu" aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? "✕ Закрити" : "☰ Меню"}</button>
    <div id="site-menu" onClick={event => { if ((event.target as HTMLElement).closest("a")) setOpen(false); }} onKeyDown={event => { if (event.key === "Escape") setOpen(false); }} className={`${open ? "flex" : "hidden"} absolute right-0 left-0 top-full z-40 flex-col gap-4 border-b bg-white p-4 text-slate-950 shadow-sm md:static md:flex md:flex-row md:items-center md:justify-end md:border-0 md:p-0 md:shadow-none`}>
      {children}
    </div>
  </div>;
}
