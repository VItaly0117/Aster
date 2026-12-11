"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useToast } from "@/components/toast-provider";

// Разовые сообщения после редиректа: сервер добавляет ?signedout=1, тут показываем тост и чистим адрес.
const FLASH: Record<string, string> = {
  signedout: "You’ve signed out. See you soon.",
};

export function FlashMessage() {
  const notify = useToast();
  const params = useSearchParams();

  // Реагуємо на зміну query, а не лише на монтування: layout живе між клієнтськими редиректами.
  useEffect(() => {
    const key = Object.keys(FLASH).find((name) => params.get(name) === "1");
    if (!key) return;
    notify(FLASH[key]);
    const url = new URL(window.location.href);
    url.searchParams.delete(key);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, [params, notify]);

  return null;
}
