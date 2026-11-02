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
  description: "Дизайн-токени та компоненти інтерфейсу.",
  robots: { index: false, follow: false },
};

// Класи записані літералами, щоб Tailwind їх знайшов під час збірки.
const SWATCHES: { token: string; className: string; note: string }[] = [
  { token: "brand", className: "bg-brand", note: "основний акцент, кнопки, посилання" },
  { token: "brand-strong", className: "bg-brand-strong", note: "hover і наголос" },
  { token: "brand-soft", className: "bg-brand-soft border border-line", note: "світлий акцентний фон" },
  { token: "muted", className: "bg-muted", note: "приглушений текст" },
  { token: "muted-strong", className: "bg-muted-strong", note: "допоміжний текст" },
  { token: "surface-muted", className: "bg-surface-muted border border-line", note: "тло панелей, hover" },
  { token: "line", className: "bg-line", note: "межі карток і таблиць" },
  { token: "line-strong", className: "bg-line-strong", note: "межі полів і кнопок" },
  { token: "danger", className: "bg-danger", note: "помилка (текст)" },
  { token: "danger-soft", className: "bg-danger-soft border border-line", note: "помилка (фон)" },
  { token: "success", className: "bg-success", note: "успіх (текст)" },
  { token: "success-soft", className: "bg-success-soft border border-line", note: "успіх (фон)" },
  { token: "warning", className: "bg-warning", note: "попередження (текст)" },
  { token: "warning-soft", className: "bg-warning-soft border border-line", note: "попередження (фон)" },
  { token: "star", className: "bg-star", note: "зірки рейтингу (декоративні, поруч число)" },
  { token: "night", className: "bg-night", note: "темна поверхня: футер" },
  { token: "night-muted", className: "bg-night-muted border border-line", note: "текст на темній поверхні" },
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
        Усі кольори й радіуси задані токенами в <code>src/app/globals.css</code> (блок <code>@theme</code>). Щоб застосувати
        новий дизайн, змінюйте значення токенів; компоненти нижче оновляться разом із усім застосунком.
      </p>

      <Section title="Кольори" hint="Клас у форматі bg-<токен>, text-<токен>, border-<токен>.">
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

      <Section title="Радіуси" hint="rounded-control (поля), rounded-card (картки), rounded-panel (великі зображення й панелі), rounded-full (кнопки, бейджі, чипи). Тіні: shadow-card, shadow-float.">
        <div className="flex gap-4">
          <div className="flex h-16 w-32 items-center justify-center rounded-control border border-line-strong text-sm">control</div>
          <div className="flex h-16 w-32 items-center justify-center rounded-card border border-line-strong bg-white text-sm shadow-card">card</div>
          <div className="flex h-16 w-32 items-center justify-center rounded-panel border border-line-strong bg-white text-sm shadow-float">panel</div>
          <div className="flex h-16 w-32 items-center justify-center rounded-full border border-line-strong text-sm">full</div>
        </div>
      </Section>

      <Section title="Типографіка">
        <p className="text-3xl font-bold tracking-tight">Заголовок першого рівня</p>
        <p className="mt-2 text-xl font-semibold">Заголовок розділу</p>
        <p className="mt-2">Основний текст сторінки. Довгі рядки переносяться, колір береться з --foreground.</p>
        <p className="mt-2 text-sm text-muted-strong">Допоміжний текст (muted-strong).</p>
        <p className="mt-1 text-sm text-muted">Приглушений підпис (muted).</p>
        <p className="mt-2">
          <a className="text-brand underline hover:text-brand-strong" href="#">
            Посилання
          </a>
        </p>
      </Section>

      <Section title="Кнопки" hint="Button і ButtonLink: variant (primary, secondary, danger, ghost), size (lg, md, sm), fullWidth. Кнопки мають повне скруглення.">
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
            Кнопка-посилання
          </ButtonLink>
        </div>
        <div className="mt-3 max-w-sm">
          <Button fullWidth>На всю ширину</Button>
        </div>
      </Section>

      <Section title="Повідомлення" hint="Alert: tone = info, success, warning, danger. Помилка озвучується одразу (role=alert).">
        <div className="space-y-3">
          <Alert tone="info">Інформаційне повідомлення.</Alert>
          <Alert tone="success">Зміни збережено.</Alert>
          <Alert tone="warning">Увага: дію не можна скасувати.</Alert>
          <Alert tone="danger">Не вдалося виконати дію. Спробуйте ще раз.</Alert>
        </div>
      </Section>

      <Section title="Бейджі">
        <div className="flex flex-wrap gap-2">
          <Badge>Нейтральний</Badge>
          <Badge tone="brand">Новий</Badge>
          <Badge tone="success">Безкоштовно</Badge>
          <Badge tone="warning">Чернетка</Badge>
          <Badge tone="danger">Заблокований</Badge>
        </div>
      </Section>

      <Section title="Картка">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardTitle>Python для початківців</CardTitle>
            <p className="mt-2 text-sm text-muted-strong">Основи мови з нуля. Приклад вмісту картки.</p>
            <div className="mt-3 flex gap-2">
              <Badge tone="success">Безкоштовно</Badge>
              <Badge>Початковий</Badge>
            </div>
          </Card>
          <Card>
            <CardTitle>Прогрес</CardTitle>
            <div className="mt-3 space-y-2">
              <ProgressBar value={65} label="Прогрес курсу" />
              <p className="text-sm text-muted-strong">65 % пройдено</p>
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Поле форми" hint="FormField: підпис, повідомлення про помилку, aria-invalid.">
        <div className="grid max-w-md gap-4">
          <FormField label="Email" name="demo-email" type="email" placeholder="name@example.com" />
          <FormField label="Пароль" name="demo-password" type="password" error="Пароль має містити щонайменше 8 символів" />
        </div>
      </Section>

      <Section title="Порожній стан">
        <EmptyState title="Курсів не знайдено" action={<ButtonLink href="/catalog">До каталогу</ButtonLink>}>
          Змініть фільтри або скиньте пошук.
        </EmptyState>
      </Section>

      <Section title="Пагінація" hint="Сталі 7 елементів, aria-current на поточній сторінці. Посилання будує викликач.">
        <Pagination page={5} totalPages={20} buildHref={(page) => `#page-${page}`} label="Приклад пагінації" />
      </Section>
    </main>
  );
}
