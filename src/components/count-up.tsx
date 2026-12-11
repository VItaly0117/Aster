"use client";

import { useEffect, useRef, useState } from "react";

// Рахує від нуля до числа в тексті («10,000+», «4.4 / 5»), коли блок потрапляє у видиму зону.
// Сервер і перше малювання віддають готовий текст: без JS, для пошуковиків і тестів нічого не змінюється.
const NUMBER = /^(\d[\d,]*(?:\.\d+)?)(.*)$/;

export function CountUp({ value, className }: { value: string; className?: string }) {
  const [text, setText] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const match = NUMBER.exec(value);
    const node = ref.current;
    if (!match || !node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, raw, suffix] = match;
    const target = Number(raw.replace(/,/g, ""));
    const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
    const grouped = raw.includes(",");
    const format = (n: number) =>
      n.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: grouped,
      }) + suffix;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1100;
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setText(t < 1 ? format(target * eased) : value);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
