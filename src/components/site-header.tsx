import Link from "next/link";
import { Search } from "lucide-react";
import { AsterLogo } from "./aster-logo";
import { ThemeToggle } from "./theme-toggle";
import { MobileNavigation } from "./mobile-navigation";
import { requireUser } from "@/lib/auth-guards";
import { auth, signOut } from "@/auth";
import { buttonClassName } from "@/lib/ui-variants";

// Шапка за макетом «Aster · Home»: логотип, три посилання по центру, дії акаунта справа.
// Макет має «Our story», але такої сторінки немає: замість неї ведемо в блог.
const NAV_LINKS = [
  { href: "/catalog", label: "Explore courses" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/blog", label: "Blog" },
];

export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="relative border-b border-line bg-surface">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-[88px] max-w-[1440px] items-center gap-x-8 px-4 py-3 text-sm sm:px-8 lg:px-[72px]"
      >
        <AsterLogo />
        <MobileNavigation>
          <div className="flex flex-col gap-4 md:flex-1 md:flex-row md:items-center md:justify-center md:gap-8">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="font-semibold text-foreground hover:text-brand">
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/catalog" aria-label="Search courses" className="text-foreground hover:text-brand">
              <Search className="size-5" />
            </Link>
            <ThemeToggle />
            {user ? (
              <>
                <Link href="/dashboard" className="font-semibold text-foreground hover:text-brand">
                  {user.firstName} {user.lastName}
                </Link>
                {user.role === "ADMIN" && (
                  <Link href="/admin" className="font-semibold text-foreground hover:text-brand">
                    Admin
                  </Link>
                )}
                <form
                  action={async () => {
                    "use server";
                    await requireUser();
                    await signOut({ redirectTo: "/" });
                  }}
                >
                  <button type="submit" className={buttonClassName({ variant: "secondary" })}>
                    Log out
                  </button>
                </form>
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
