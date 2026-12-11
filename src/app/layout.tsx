import type { Metadata } from "next";
import { Geist_Mono, Inter, Montserrat_Alternates } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FlashMessage } from "@/components/flash-message";
import { NavigationProgress } from "@/components/navigation-progress";
import { PointerGlow } from "@/components/pointer-glow";
import { ToastProvider } from "@/components/toast-provider";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/site-config";
import { THEME_INIT_SCRIPT } from "@/lib/theme-init";
import "./globals.css";

// Шрифти макета V2: Inter для тексту й інтерфейсу, Montserrat Alternates для заголовків (клас font-display).
// Кирилиця обов'язкова: без підмножини cyrillic браузер підставить системний шрифт для українських літер.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const montserratAlt = Montserrat_Alternates({
  variable: "--font-montserrat-alt",
  weight: ["600", "700"],
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${montserratAlt.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Блокуючий скрипт у <head> ставить тему до першого малювання, інакше темна тема блимає світлою.
            Клас .dark на <html> додає скрипт, тому React бачить розбіжність атрибутів — звідси suppressHydrationWarning. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <a
            href="#main-content"
            className="sr-only z-[100] rounded-control bg-surface px-4 py-2 font-medium text-brand-strong shadow focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <div id="main-content" tabIndex={-1} className="contents">
            {children}
          </div>
          <SiteFooter />
          <PointerGlow />
          <NavigationProgress />
          <Suspense fallback={null}>
            <FlashMessage />
          </Suspense>
        </ToastProvider>
      </body>
    </html>
  );
}
