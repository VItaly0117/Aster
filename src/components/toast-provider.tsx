"use client";
import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState } from "react";
import { notificationReducer, type Notification } from "@/lib/notifications";

type Notify = (message: string, kind?: Notification["kind"]) => void;
const ToastContext = createContext<Notify>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [messages, dispatch] = useReducer(notificationReducer, []);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Тост спершу грає slide-out-right і лише потім видаляється з редьюсера (по animationend).
  const [leaving, setLeaving] = useState<ReadonlySet<string>>(new Set());
  const leave = useCallback((id: string) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dispatch({ type: "dismiss", id });
      return;
    }
    setLeaving(current => new Set(current).add(id));
  }, []);
  function finishLeave(id: string) {
    if (!leaving.has(id)) return;
    dispatch({ type: "dismiss", id });
    setLeaving(current => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }
  const notify = useCallback<Notify>((message, kind = "success") => {
    const id = crypto.randomUUID();
    dispatch({ type: "add", item: { id, message, kind } });
    const timer = setTimeout(() => {
      leave(id);
      timers.current = timers.current.filter(item => item !== timer);
    }, 7000);
    timers.current.push(timer);
  }, [leave]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return <ToastContext.Provider value={notify}>{children}
    <div
      className="fixed right-4 bottom-4 left-4 z-50 grid gap-3 sm:left-auto sm:w-96"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {messages.map(item => <div key={item.id} role={item.kind === "error" ? "alert" : "status"} onAnimationEnd={event => { if (event.target === event.currentTarget) finishLeave(item.id); }} className={`${leaving.has(item.id) ? "slide-out-right" : "slide-in-right"} flex items-start gap-3 rounded-card border p-4 shadow-float ${item.kind === "error" ? "border-danger-line bg-danger-soft text-danger" : "border-line bg-success-soft text-success"}`}>
        <p className="min-w-0 flex-1 break-words">{item.message}</p><button aria-label="Dismiss notification" className="text-lg leading-none" onClick={() => leave(item.id)}>×</button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}
