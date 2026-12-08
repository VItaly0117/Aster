import type { Metadata } from "next";
import { FormField } from "@/components/form-field";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ProgressBar } from "@/components/ui/progress-bar";

// Внутрішня сторінка для дизайнерів і розробників: усі токени й компоненти в одному місці.
// Не індексується (noindex, закрито в robots.ts, немає в sitemap). Значення токенів — src/app/globals.css (@theme).
export const metadata: Metadata = {
  title: "UI-kit",
  description: "Design tokens and interface components.",
  robots: { index: false, follow: false },
};

// Класи записані літералами, щоб Tailwind їх знайшов під час збірки.
const SWATCHES: { token: string; className: string; note: string }[] = [
  { token: "brand", className: "bg-brand-fill", note: "main accent, buttons, links" },
  { token: "brand-strong", className: "bg-brand-strong", note: "hover and emphasis" },
  { token: "brand-soft", className: "bg-brand-soft border border-line", note: "light accent background" },
  { token: "muted", className: "bg-muted", note: "muted text" },
  { token: "muted-strong", className: "bg-muted-strong", note: "secondary text" },
  { token: "surface-muted", className: "bg-surface-muted border border-line", note: "panel background, hover" },
  { token: "line", className: "bg-line", note: "card and table borders" },
  { token: "line-strong", className: "bg-line-strong", note: "field and button borders" },
  { token: "danger", className: "bg-danger", note: "error (text)" },
  { token: "danger-soft", className: "bg-danger-soft border border-line", note: "error (background)" },
  { token: "success", className: "bg-success", note: "success (text)" },
  { token: "success-soft", className: "bg-success-soft border border-line", note: "success (background)" },
  { token: "warning", className: "bg-warning", note: "warning (text)" },
  { token: "warning-soft", className: "bg-warning-soft border border-line", note: "warning (background)" },
  { token: "star", className: "bg-star", note: "rating stars (decorative, the number is shown next to them)" },
  { token: "night", className: "bg-night", note: "dark surface: footer" },
  { token: "night-muted", className: "bg-night-muted border border-line", note: "text on a dark surface" },
];

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-12" aria-labelledby={`s-${title}`}>
      <h2 id={`s-${title}`} className="text-xl font-semibold">
        {title}
      </h2>
      {hint ? <p className="mt-1 text-sm text-muted-strong">{hint}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function UiKitPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">UI-kit</h1>
      <p className="mt-2 max-w-2xl text-muted-strong">
        All colors and radii are defined as tokens in <code>src/app/globals.css</code> (the <code>@theme</code>block). To apply a new design, change the token values; the components below update together with the whole app.
      </p>

      <Section title="Colors" hint="Class format: bg-<token>, text-<token>, border-<token>.">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SWATCHES.map((swatch) => (
            <li key={swatch.token} className="flex items-center gap-3">
              <span aria-hidden="true" className={`h-10 w-10 shrink-0 rounded-control ${swatch.className}`} />
              <span>
                <code className="text-sm">{swatch.token}</code>
                <span className="block text-xs text-muted-strong">{swatch.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Radii" hint="rounded-control (fields), rounded-card (cards), rounded-panel (large images and panels), rounded-full (buttons, badges, chips). Shadows: shadow-card, shadow-float.">
        <div className="flex gap-4">
          <div className="flex h-16 w-32 items-center justify-center rounded-control border border-line-strong text-sm">control</div>
          <div className="flex h-16 w-32 items-center justify-center rounded-card border border-line-strong bg-surface text-sm shadow-card">card</div>
          <div className="flex h-16 w-32 items-center justify-center rounded-panel border border-line-strong bg-surface text-sm shadow-float">panel</div>
          <div className="flex h-16 w-32 items-center justify-center rounded-full border border-line-strong text-sm">full</div>
        </div>
      </Section>

      <Section title="Typography">
        <p className="text-3xl font-bold tracking-tight">Heading level one</p>
        <p className="mt-2 text-xl font-semibold">Section heading</p>
        <p className="mt-2">Main page text. Long lines wrap, and the color comes from --foreground.</p>
        <p className="mt-2 text-sm text-muted-strong">Secondary text (muted-strong).</p>
        <p className="mt-1 text-sm text-muted">Muted caption (muted).</p>
        <p className="mt-2">
          <a className="text-brand underline hover:text-brand-strong" href="#">
            Link
          </a>
        </p>
      </Section>

      <Section title="Buttons" hint="Button and ButtonLink: variant (primary, secondary, danger, ghost), size (lg, md, sm), fullWidth. Buttons are fully rounded.">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button size="lg">Large primary</Button>
          <Button size="sm">Small primary</Button>
          <Button size="sm" variant="secondary">
            Small secondary
          </Button>
          <ButtonLink href="/catalog" variant="secondary">
            Link button
          </ButtonLink>
        </div>
        <div className="mt-3 max-w-sm">
          <Button fullWidth>Full width</Button>
        </div>
      </Section>

      <Section title="Alerts" hint="Alert: tone = info, success, warning, danger. Errors are announced immediately (role=alert).">
        <div className="space-y-3">
          <Alert tone="info">Informational message.</Alert>
          <Alert tone="success">Changes saved.</Alert>
          <Alert tone="warning">Warning: this action cannot be undone.</Alert>
          <Alert tone="danger">We could not complete the action. Please try again.</Alert>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="brand">New</Badge>
          <Badge tone="success">Free</Badge>
          <Badge tone="warning">Draft</Badge>
          <Badge tone="danger">Blocked</Badge>
        </div>
      </Section>

      <Section title="Card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardTitle>Python for Beginners</CardTitle>
            <p className="mt-2 text-sm text-muted-strong">Language basics from scratch. Example card content.</p>
            <div className="mt-3 flex gap-2">
              <Badge tone="success">Free</Badge>
              <Badge>Beginner</Badge>
            </div>
          </Card>
          <Card>
            <CardTitle>Progress</CardTitle>
            <div className="mt-3 space-y-2">
              <ProgressBar value={65} label="Course progress" />
              <p className="text-sm text-muted-strong">65% completed</p>
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Form field" hint="FormField: label, error message, aria-invalid.">
        <div className="grid max-w-md gap-4">
          <FormField label="Email" name="demo-email" type="email" placeholder="name@example.com" />
          <FormField label="Password" name="demo-password" type="password" error="The password must be at least 8 characters long" />
        </div>
      </Section>

      <Section title="Empty state">
        <EmptyState title="No courses found" action={<ButtonLink href="/catalog">Back to the catalog</ButtonLink>}>
          Change the filters or reset your search.
        </EmptyState>
      </Section>

      <Section title="Pagination" hint="Always 7 items, with aria-current on the current page. The caller builds the links.">
        <Pagination page={5} totalPages={20} buildHref={(page) => `#page-${page}`} label="Pagination example" />
      </Section>
    </main>
  );
}
