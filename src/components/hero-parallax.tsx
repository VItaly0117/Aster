"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Параллакс hero: шари всередині зсуваються за курсором на різну глибину (CSS-змінні --px/--py від -1 до 1).
// Стан React не змінюється: пишемо змінні прямо в style, не частіше за кадр.
export function HeroParallax({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    const area = node?.closest("section");
    if (!node || !area) return;
    // Лише точний вказівник і без reduced-motion: на дотикових екранах ефекту немає.
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    function onMove(event: PointerEvent) {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = area!.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        node!.style.setProperty("--px", x.toFixed(3));
        node!.style.setProperty("--py", y.toFixed(3));
      });
    }
    function onLeave() {
      node!.style.setProperty("--px", "0");
      node!.style.setProperty("--py", "0");
    }
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {children}
    </div>
  );
}
