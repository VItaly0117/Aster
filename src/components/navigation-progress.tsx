"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Тонка смуга зверху під час переходу між сторінками: App Router сам нічого не показує, поки сервер готує сторінку.
// Старт: клік по внутрішньому посиланню. Завершення: зміна pathname (або запобіжний таймер для зміни лише query).
type Phase = "idle" | "loading" | "done";

export function NavigationProgress() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function later(fn: () => void, ms: number) {
    timers.current.push(setTimeout(fn, ms));
  }
  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      clearTimers();
      setPhase("loading");
      later(() => setPhase("idle"), 10000);
    }
    // capture: next/link зупиняє подію (preventDefault) раніше, ніж вона дійде до document у фазі bubble.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    // Новий pathname = сторінка готова: смуга добігає до кінця й зникає.
    const frame = requestAnimationFrame(() => {
      setPhase((current) => {
        if (current !== "loading") return current;
        clearTimers();
        later(() => setPhase("idle"), 400);
        return "done";
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  if (phase === "idle") return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]">
      <div className={phase === "done" ? "nav-progress-done h-full bg-brand-fill" : "nav-progress h-full bg-brand-fill"} />
    </div>
  );
}
