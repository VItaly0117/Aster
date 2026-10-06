import type { ReactNode } from "react";
import { badgeClassName, cx, type BadgeTone } from "@/lib/ui-variants";

export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={cx(badgeClassName(tone), className)}>{children}</span>;
}
