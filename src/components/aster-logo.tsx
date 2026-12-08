import Link from "next/link";
import { Sparkles } from "lucide-react";
import { SITE_NAME } from "@/lib/site-config";

// Логотип з макета: квадратний знак з іскрами + слово малими літерами шрифтом Lora.
// tone="dark" — для темного футера (білий знак, білий текст).
export function AsterLogo({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <Link href="/" aria-label={`${SITE_NAME}, home`} className="flex items-center gap-[9px]">
      <span
        aria-hidden="true"
        className={`flex size-8 items-center justify-center rounded-[10px] ${dark ? "bg-surface text-brand" : "bg-brand-fill text-white"}`}
      >
        <Sparkles className="size-[23px]" strokeWidth={1.75} />
      </span>
      <span className={`font-display text-[30px] leading-none ${dark ? "text-white" : "text-foreground"}`}>
        {SITE_NAME.toLowerCase()}
      </span>
    </Link>
  );
}
