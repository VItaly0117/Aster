import Link from "next/link";
export function SiteFooter() {
  return <footer className="mt-auto border-t bg-slate-50 px-4 py-8 text-slate-800"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-6">
    <div><p className="font-semibold">Prometheus-клон</p><p className="mt-2 text-sm">Навчальний дипломний проєкт</p><address className="mt-2 text-sm not-italic">hello@prometheus-clone.local</address></div>
    <nav aria-label="Навігація у футері" className="flex flex-wrap gap-4"><Link href="/catalog">Каталог</Link><Link href="/categories">Категорії</Link><Link href="/blog">Блог</Link><Link href="/login">Увійти</Link><Link href="/register">Реєстрація</Link></nav>
  </div></footer>;
}
