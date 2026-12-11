import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { AsterLogo } from "./aster-logo";
import { ThemeToggle } from "./theme-toggle";
import { MobileNavigation } from "./mobile-navigation";
import { UserMenu } from "./user-menu";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { auth, signOut } from "@/auth";
import { buttonClassName } from "@/lib/ui-variants";

// Шапка за макетом «Aster · Home»: логотип, три посилання по центру, дії акаунта справа.
const NAV_LINKS = [
  { href: "/catalog", label: "Explore courses" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/about", label: "Our story" },
];

export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;
  let avatarUrl: string | null = null;
  if (user) {
    try {
      avatarUrl = (await prisma.user.findUnique({ where: { id: user.id }, select: { avatarUrl: true } }))?.avatarUrl ?? null;
    } catch {
      // Без БД показуємо ініціали у меню профілю.
    }
  }

  async function logoutAction() {
    "use server";
    await requireUser();
    await signOut({ redirectTo: "/?signedout=1" });
  }

  return (
    <header style={{ viewTransitionName: "site-header" }} className="site-header sticky top-0 z-40 border-b border-line bg-surface">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-[88px] max-w-[1440px] items-center gap-x-8 px-4 py-3 text-sm sm:px-8 lg:px-[72px]"
      >
        <AsterLogo />
        <MobileNavigation>
          <div className="flex flex-col gap-4 md:flex-1 md:flex-row md:items-center md:justify-center md:gap-8">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="font-semibold text-foreground transition-colors hover:text-brand">
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/catalog" aria-label="Search courses" className="text-foreground transition-colors hover:text-brand">
              <Search className="size-5" />
            </Link>
            <ThemeToggle />
            {user ? (
              <>
                <Link href="/dashboard" aria-label="Notifications" className="text-foreground transition-colors hover:text-brand">
                  <Bell className="size-5" />
                </Link>
                <UserMenu
                  firstName={user.firstName}
                  lastName={user.lastName}
                  email={user.email ?? ""}
                  avatarUrl={avatarUrl}
                  isAdmin={user.role === "ADMIN"}
                  logoutAction={logoutAction}
                />
              </>
            ) : (
              <>
                <Link href="/login" className={buttonClassName({ variant: "secondary" })}>
                  Log In
                </Link>
                <Link href="/register" className={buttonClassName()}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </MobileNavigation>
      </nav>
    </header>
  );
}
