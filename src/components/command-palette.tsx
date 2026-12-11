"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, BookOpen, CornerDownLeft, FileText, Search } from "lucide-react";
import { searchCommands, type IndexedCourse } from "@/lib/command-search";

const noopSubscribe = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad/.test(navigator.platform);

// Палітра пошуку: ⌘K / Ctrl+K або кнопка-лупа в шапці. Стрілки ходять по результатах, Enter відкриває.
export function CommandPalette({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [courses, setCourses] = useState<IndexedCourse[] | null>(null);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const isApple = useSyncExternalStore(noopSubscribe, isApplePlatform, () => false);

  const items = useMemo(() => searchCommands(query, courses ?? [], signedIn), [query, courses, signedIn]);

  function show() {
    setQuery("");
    setActive(0);
    setClosing(false);
    setOpen(true);
    if (courses === null) {
      // Індекс вантажимо лише при першому відкритті: решті відвідувачів він не потрібен.
      fetch("/api/search-index")
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
        .then((body: { courses: IndexedCourse[] }) => setCourses(body.courses))
        .catch(() => setFailed(true));
    }
  }

  function finishClose() {
    setOpen(false);
    setClosing(false);
    triggerRef.current?.focus();
  }

  function close() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finishClose();
    else setClosing(true);
  }

  function go(href: string) {
    setOpen(false);
    setClosing(false);
    router.push(href);
  }

  useEffect(() => {
    function onGlobalKey(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) close();
        else show();
      }
    }
    document.addEventListener("keydown", onGlobalKey);
    return () => document.removeEventListener("keydown", onGlobalKey);
  });

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function onInputKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => (current + step + items.length) % items.length);
    } else if (event.key === "Enter") {
      const item = items[active];
      if (item) {
        event.preventDefault();
        go(item.href);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  const activeId = items[active] ? `${listId}-${active}` : undefined;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={show}
        aria-label="Open search"
        aria-keyshortcuts={isApple ? "Meta+K" : "Control+K"}
        className="flex items-center gap-2 text-foreground transition-colors hover:text-brand"
      >
        <Search aria-hidden="true" className="size-5" />
        <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-sans text-[11px] font-semibold text-muted lg:inline">
          {isApple ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>
      {open &&
        createPortal(
          <div
            onAnimationEnd={(event) => {
              if (closing && event.target === event.currentTarget) finishClose();
            }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
            className={`${closing ? "fade-out" : "fade-in"} fixed inset-0 z-50 flex items-start justify-center bg-night/60 px-4 pt-[12vh] backdrop-blur-sm`}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Search"
              className={`${closing ? "pop-out" : "palette-in"} w-full max-w-[600px] overflow-hidden rounded-card border border-line bg-surface shadow-float`}
            >
              <div className="flex items-center gap-3 border-b border-line px-5">
                <Search aria-hidden="true" className="size-5 shrink-0 text-muted" />
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-activedescendant={activeId}
                  aria-autocomplete="list"
                  aria-label="Search courses and pages"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onInputKey}
                  placeholder="Search courses and pages…"
                  className="h-14 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted focus-visible:outline-none"
                />
                <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[11px] font-semibold text-muted">Esc</kbd>
              </div>

              {/* key={query}: при кожному новому запиті результати знову з'являються по черзі. */}
              <ul key={query} id={listId} role="listbox" aria-label="Results" className="max-h-[52vh] overflow-y-auto p-2">
                {items.map((item, index) => {
                  const Icon = item.kind === "course" ? BookOpen : FileText;
                  const selected = index === active;
                  return (
                    <li
                      key={item.href}
                      id={`${listId}-${index}`}
                      role="option"
                      aria-selected={selected}
                      onMouseMove={() => setActive(index)}
                      onClick={() => go(item.href)}
                      style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
                      className={`rise-in flex cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors ${
                        selected ? "bg-brand-soft" : ""
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                          selected ? "bg-brand-fill text-white" : "bg-brand-soft text-brand"
                        }`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">{item.title}</span>
                        {item.subtitle && <span className="block truncate text-xs text-muted">{item.subtitle}</span>}
                      </span>
                      {selected ? (
                        <CornerDownLeft aria-hidden="true" className="size-4 shrink-0 text-brand" />
                      ) : (
                        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
                      )}
                    </li>
                  );
                })}
              </ul>

              <p role="status" className="border-t border-line px-5 py-3 text-xs text-muted">
                {failed
                  ? "Courses could not be loaded. Pages are still searchable."
                  : courses === null
                    ? "Loading courses…"
                    : items.length === 0
                      ? `Nothing found for “${query.trim()}”.`
                      : `${items.length} ${items.length === 1 ? "result" : "results"} · ↑↓ to move · Enter to open`}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
