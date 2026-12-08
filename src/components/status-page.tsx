import type { ReactNode } from "react";
import { PageShell } from "@/components/ui/page";

// Повноекранний стан: 404, помилка, відмова в доступі. Великий підпис, заголовок Lora, пояснення, дії.
export function StatusPage({
  code,
  title,
  children,
  actions,
}: {
  code?: string;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <PageShell width="reading" className="py-20 text-center lg:py-28">
      {code && <p className="font-display text-[88px] leading-none text-brand">{code}</p>}
      <h1 className="mt-4 font-display text-4xl leading-[1.15] text-foreground">{title}</h1>
      {children && <p className="mx-auto mt-3 max-w-md text-base leading-normal text-muted">{children}</p>}
      {actions && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
    </PageShell>
  );
}
