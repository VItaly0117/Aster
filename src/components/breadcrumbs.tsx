import Link from "next/link";
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return <nav aria-label="Хлібні крихти" className="mb-5 text-sm text-muted-strong"><ol className="flex flex-wrap gap-2">
    <li><Link className="underline" href="/">Головна</Link></li>
    {items.map((item, index) => <li key={index} className="flex min-w-0 gap-2"><span aria-hidden="true">/</span>{item.href ? <Link className="break-words underline" href={item.href}>{item.label}</Link> : <span aria-current={index === items.length - 1 ? "page" : undefined} className="break-words">{item.label}</span>}</li>)}
  </ol></nav>;
}
