export default function CourseLoading() {
  return (
    <main aria-busy="true" aria-label="Loading course" className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-8 lg:px-[72px] lg:py-14">
      <p role="status" className="sr-only">
        Loading course…
      </p>
      <div aria-hidden="true" className="motion-safe:animate-pulse space-y-6">
        <div className="h-4 w-56 rounded-full bg-surface-muted" />
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="h-6 w-40 rounded-full bg-surface-muted" />
              <div className="h-14 w-4/5 rounded-full bg-surface-muted" />
              <div className="h-6 w-2/3 rounded-full bg-surface-muted" />
            </div>
            <div className="h-12 w-full rounded-full bg-surface shadow-card" />
            <div className="h-44 rounded-card bg-surface p-6 shadow-card" />
            <div className="h-56 rounded-card bg-surface p-6 shadow-card" />
          </div>
          <div className="h-[460px] rounded-card bg-surface p-5 shadow-float">
            <div className="h-[175px] rounded-[12px] bg-surface-muted" />
            <div className="mt-5 h-10 w-32 rounded-full bg-surface-muted" />
            <div className="mt-5 h-12 w-full rounded-full bg-surface-muted" />
          </div>
        </div>
      </div>
    </main>
  );
}
