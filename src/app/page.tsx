import Link from "next/link";

// Головна сторінка — Епік 16 (docs/07-task-backlog.md).
// TODO: hero-банер, популярні/нові/безкоштовні курси, професійні програми, відгуки, футер.
const ROUTES = [
  { href: "/catalog", label: "Каталог курсів" },
  { href: "/dashboard", label: "Особистий кабінет" },
  { href: "/login", label: "Увійти" },
  { href: "/register", label: "Зареєструватися" },
  { href: "/admin", label: "Адмін-панель" },
  { href: "/blog", label: "Блог (опційно)" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-semibold">Prometheus-клон</h1>
      <p className="mt-2 text-neutral-500">
        Навчальний веб-застосунок для дипломного проєкту. Заглушка головної
        сторінки — Епік 16. Повний план: <code>docs/07-task-backlog.md</code>.
      </p>
      <ul className="mt-8 space-y-2">
        {ROUTES.map((r) => (
          <li key={r.href}>
            <Link className="text-blue-600 underline" href={r.href}>
              {r.label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
