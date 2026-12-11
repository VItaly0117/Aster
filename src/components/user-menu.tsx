"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFormStatus } from "react-dom";
import { BookOpen, LogOut, Settings, Shield } from "lucide-react";

interface UserMenuProps {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  isAdmin: boolean;
  logoutAction: () => Promise<void>;
}

// Кнопка виходу: поки сервер знищує сесію, показуємо спінер і напівпрозорий екран, а не «мовчки» чекаємо редиректу.
function LogoutButton() {
  const { pending } = useFormStatus();
  return (
    <>
      <button
        role="menuitem"
        type="submit"
        disabled={pending}
        className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left font-medium text-danger hover:bg-danger-soft"
      >
        {pending ? null : <LogOut aria-hidden="true" className="size-4" />}
        {pending ? "Signing out…" : "Log out"}
      </button>
      {pending &&
        createPortal(
          <div
            role="status"
            className="signout-overlay fixed inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-background/85 backdrop-blur-sm"
          >
            <span aria-hidden="true" className="size-8 animate-spin rounded-full border-[3px] border-brand border-r-transparent" />
            <p className="font-display text-xl text-foreground">Signing you out…</p>
          </div>,
          document.body,
        )}
    </>
  );
}

export function UserMenu({ firstName, lastName, email, avatarUrl, isAdmin, logoutAction }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const currentPathname = usePathname();
  const [pathname, setPathname] = useState(currentPathname);

  // Перехід на іншу сторінку (зокрема кнопками «назад/вперед») закриває меню.
  if (currentPathname !== pathname) {
    setPathname(currentPathname);
    setOpen(false);
    setClosing(false);
  }

  // Закриття через анімацію menu-out; панель зникає по animationend. Без анімацій — одразу.
  function close() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setOpen(false);
    else setClosing(true);
  }
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    // pointerdown, а не mousedown: на сенсорних екранах спрацьовує одразу на дотик.
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        close();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "A";

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Account menu"
        aria-expanded={open && !closing}
        aria-haspopup="menu"
        onClick={() => (open && !closing ? close() : (setClosing(false), setOpen(true)))}
        className="relative flex size-9 items-center justify-center overflow-hidden rounded-full border border-line bg-brand-soft font-display text-sm text-brand transition active:scale-95 hover:border-brand"
      >
        {avatarUrl ? (
          <Image alt="" className="object-cover" fill sizes="36px" src={avatarUrl} unoptimized={/^https?:/.test(avatarUrl)} />
        ) : (
          initials
        )}
      </button>

      {open && (
        <div
          role="menu"
          onAnimationEnd={(event) => {
            if (closing && event.target === event.currentTarget) {
              setOpen(false);
              setClosing(false);
            }
          }}
          className={`${closing ? "menu-out" : "menu-pop"} z-50 mt-2 max-md:fixed max-md:inset-x-4 md:absolute md:right-0 md:top-full md:w-60 rounded-card border border-line bg-surface p-2 text-sm shadow-float`}
        >
          <div className="border-b border-line-soft px-3 py-2.5">
            <p className="truncate font-semibold text-foreground">
              {firstName} {lastName}
            </p>
            {email && <p className="truncate text-xs text-muted">{email}</p>}
          </div>
          <div className="py-1">
            <Link
              role="menuitem"
              href="/dashboard"
              onClick={close}
              className="flex items-center gap-2.5 rounded-control px-3 py-2 text-foreground hover:bg-surface-muted hover:text-brand"
            >
              <BookOpen aria-hidden="true" className="size-4 text-muted" />
              My learning
            </Link>
            <Link
              role="menuitem"
              href="/dashboard/profile"
              onClick={close}
              className="flex items-center gap-2.5 rounded-control px-3 py-2 text-foreground hover:bg-surface-muted hover:text-brand"
            >
              <Settings aria-hidden="true" className="size-4 text-muted" />
              Profile &amp; settings
            </Link>
            {isAdmin && (
              <Link
                role="menuitem"
                href="/admin"
                onClick={close}
                className="flex items-center gap-2.5 rounded-control px-3 py-2 text-foreground hover:bg-surface-muted hover:text-brand"
              >
                <Shield aria-hidden="true" className="size-4 text-muted" />
                Admin
              </Link>
            )}
          </div>
          <div className="border-t border-line-soft pt-1">
            <form action={logoutAction}>
              <LogoutButton />
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
