export default function CatalogLoading() {
  return (
    <main aria-busy="true" aria-label="Loading catalog" className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-8 lg:px-[72px] lg:py-14">
      <p role="status" className="sr-only">
        Loading catalog…
      </p>
      <div aria-hidden="true" className="motion-safe:animate-pulse space-y-8">
        <div className="space-y-3">
          <div className="h-4 w-32 rounded-full bg-surface-muted" />
          <div className="h-12 w-2/3 max-w-xl rounded-full bg-surface-muted" />
          <div className="h-5 w-1/2 max-w-md rounded-full bg-surface-muted" />
          <div className="mt-4 h-14 max-w-[800px] rounded-full bg-surface shadow-card" />
        </div>
        <div className="rounded-card bg-surface p-6 shadow-float space-y-5">
          <div className="flex flex-wrap gap-2.5">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-9 w-28 rounded-full bg-surface-muted" />
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-11 rounded-control bg-surface-muted" />
            ))}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-[340px] rounded-card bg-surface p-3 shadow-card">
              <div className="h-[185px] rounded-[12px] bg-surface-muted" />
              <div className="mt-4 space-y-2.5 px-2">
                <div className="h-5 w-24 rounded-full bg-surface-muted" />
                <div className="h-6 w-4/5 rounded-full bg-surface-muted" />
                <div className="h-4 w-1/2 rounded-full bg-surface-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
