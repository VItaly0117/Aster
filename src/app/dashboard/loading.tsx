export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard" className="motion-safe:animate-pulse space-y-7">
      <p role="status" className="sr-only">
        Loading dashboard…
      </p>
      <div aria-hidden="true" className="space-y-7">
        <div className="space-y-3">
          <div className="h-3.5 w-32 rounded-full bg-surface-muted" />
          <div className="h-11 w-72 rounded-full bg-surface-muted" />
          <div className="h-4 w-80 max-w-full rounded-full bg-surface-muted" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-24 rounded-card bg-surface p-5 shadow-card">
              <div className="h-full rounded-control bg-surface-muted" />
            </div>
          ))}
        </div>
        <div className="h-36 rounded-card bg-brand-soft/60" />
        <div className="space-y-4">
          <div className="h-8 w-44 rounded-full bg-surface-muted" />
          <div className="h-12 w-full rounded-full bg-surface shadow-card" />
          {[1, 2].map((item) => (
            <div key={item} className="h-36 rounded-card bg-surface p-4 shadow-card" />
          ))}
        </div>
      </div>
    </div>
  );
}
