import type { Metadata } from "next";
import { Geist_Mono, Inter, Lora } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ToastProvider } from "@/components/toast-provider";
import "./globals.css";

// Шрифти макета: Inter для тексту й інтерфейсу, Lora для заголовків (клас font-serif).
// Кирилиця обов'язкова: без підмножини cyrillic браузер підставить системний шрифт для українських літер.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Prometheus-клон — онлайн-навчання", template: "%s | Prometheus-клон" },
  description: "Курси українською, навчальні матеріали та професійний розвиток у власному темпі.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uk"
      className={`${inter.variable} ${lora.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <a
            href="#main-content"
            className="sr-only z-[100] rounded-control bg-white px-4 py-2 font-medium text-brand-strong shadow focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Перейти до змісту
          </a>
          <SiteHeader />
          <div id="main-content" tabIndex={-1} className="contents">
            {children}
          </div>
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
