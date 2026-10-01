import Link from "next/link";
import { MobileNavigation } from "./mobile-navigation";
import { requireUser } from "@/lib/auth-guards";
import { auth, signOut } from "@/auth";

// Мінімальна шапка (Епік 1: вхід/вихід). Повноцінний дизайн — Епіки 16/18.
export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="relative border-b border-neutral-200 bg-white text-slate-950">
      <nav className="mx-auto flex max-w-7xl items-center gap-x-4 gap-y-2 px-4 py-3 text-sm">
        <Link href="/" className="font-semibold">
          Prometheus-клон
        </Link>
        <MobileNavigation>
        <Link href="/catalog">Каталог</Link>
        <Link href="/categories">Категорії</Link>
        <Link href="/blog">Блог</Link>
        <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2">
          {user ? (
            <>
              <Link href="/dashboard">
                {user.firstName} {user.lastName}
              </Link>
              {user.role === "ADMIN" && <Link href="/admin">Адмін-панель</Link>}
              <form
                action={async () => {
                  "use server";
                  await requireUser();
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button type="submit" className="text-blue-600 underline">
                  Вийти
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">Увійти</Link>
              <Link href="/register">Реєстрація</Link>
            </>
          )}
        </div>
        </MobileNavigation>
      </nav>
    </header>
  );
}
