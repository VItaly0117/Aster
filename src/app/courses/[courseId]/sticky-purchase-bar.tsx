"use client";

import { useEffect, useState, type ReactNode } from "react";

// Липка нижня панель покупки (< 1024 px). Ховається, поки на екрані основний блок покупки
// (#course-purchase): інакше дві однакові кнопки «Enroll in course» стоять одна над одною.
export function StickyPurchaseBar({ targetId, children }: { targetId: string; children: ReactNode }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), {
      // Нижні ~90 px екрана займає сама панель: блок має вийти з-під неї, щоб рахуватися видимим.
      rootMargin: "0px 0px -90px 0px",
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  return (
    <div
      aria-hidden={hidden}
      inert={hidden}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-float transition-transform duration-300 ease-out lg:hidden ${
        hidden ? "translate-y-full" : ""
      }`}
    >
      {children}
    </div>
  );
}
