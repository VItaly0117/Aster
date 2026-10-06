export function PageSkeleton() {
  return <main aria-busy="true" aria-label="Завантаження" className="mx-auto w-full max-w-7xl px-4 py-10"><p role="status" className="sr-only">Завантаження сторінки…</p><div aria-hidden="true" className="motion-safe:animate-pulse"><div className="mb-8 h-10 w-2/3 rounded-control bg-slate-200" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map(item => <div key={item} className="h-48 rounded-control bg-slate-100" />)}</div></div></main>;
}
