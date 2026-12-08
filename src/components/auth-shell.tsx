import type { ReactNode } from "react";
import { PageShell, Panel } from "@/components/ui/page";

// Каркас сторінок входу, реєстрації та відновлення пароля: вузька біла панель з заголовком Lora
// і блоком посилань під нею.
export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <PageShell width="narrow" className="py-10 lg:py-16">
      <Panel as="div" className="p-8 shadow-float">
        <h1 className="font-display text-[32px] leading-[1.15] text-foreground">{title}</h1>
        {description && <p className="mt-2 text-sm leading-normal text-muted">{description}</p>}
        {children}
      </Panel>
      {footer && <div className="mt-6 space-y-2 text-center text-sm text-muted">{footer}</div>}
    </PageShell>
  );
}
