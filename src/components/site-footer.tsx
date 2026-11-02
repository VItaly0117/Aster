import Link from "next/link";
import { AsterLogo } from "./aster-logo";
import { SITE_NAME } from "@/lib/site-config";

// Тёмный футер за макетом. Групи посилань містять лише існуючі сторінки
// (у макеті є «Teach with us», «Help center», політики, але таких сторінок у проєкті немає).
const LINK_GROUPS = [
  {
    title: "Learn",
    links: [
      { href: "/catalog", label: "All courses" },
      { href: "/catalog?type=free", label: "Free courses" },
      { href: "/categories", label: "Categories" },
    ],
  },
  {
    title: SITE_NAME,
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/login", label: "Log In" },
      { href: "/register", label: "Sign Up" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-night text-night-muted">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-10 sm:px-8 lg:px-[72px]">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="flex max-w-[430px] flex-col gap-3">
            <AsterLogo tone="dark" />
            <p className="text-sm leading-normal">A space for curious minds. A path to what’s next.</p>
          </div>
          <nav aria-label="Footer" className="flex gap-16 text-sm md:gap-24">
            {LINK_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-2.5">
                <p className="font-semibold text-white">{group.title}</p>
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <p className="text-xs">© {new Date().getFullYear()} {SITE_NAME} Learning. A student diploma project.</p>
      </div>
    </footer>
  );
}
