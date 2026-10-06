import type { ReactNode } from "react";
import { alertClassName, cx, type AlertTone } from "@/lib/ui-variants";

// Повідомлення про стан. Помилка озвучується одразу (role="alert"), решта — ввічливо (role="status").
export function Alert({
  tone = "info",
  children,
  className,
}: {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx(alertClassName(tone), className)}>
      {children}
    </div>
  );
}
