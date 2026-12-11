import { Breadcrumbs } from "@/components/breadcrumbs";
import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseTile, toTileCourse } from "@/components/course-tile";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { Pagination } from "@/components/ui/pagination";
import { loadCatalogData } from "@/lib/catalog-data";
import { parseCatalogParams } from "@/lib/catalog-query";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { buttonClassName, cx } from "@/lib/ui-variants";

export const dynamic = "force-dynamic";
export const metadata = { title: "Course catalog", description: "Search, filters and curated lists of online courses." };

const PAGE_SIZE = 12;

type CatalogSearchParams = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePage(value: string | string[] | undefined): number {
  const parsed = Number(firstParam(value));
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function pageHref(params: CatalogSearchParams, page: number): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (key === "page" || value === undefined) {
      continue;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        query.append(key, item);
      }
    } else {
      query.set(key, value);
    }
  }

  if (page > 1) {
    query.set("page", String(page));
  }

  const queryString = query.toString();
  return queryString === "" ? "/catalog" : `/catalog?${queryString}`;
}

function DataUnavailable() {
  return (
    <PageShell width="wide">
      <PageHeading eyebrow="Catalog" title="Course catalog" />
      <EmptyState title="The catalog is temporarily unavailable">Please try again later.</EmptyState>
    </PageShell>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cx("flex flex-col gap-1.5", className)}>
      <span className={FIELD_LABEL_CLASS}>{label}</span>
      {children}
    </label>
  );
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const rawParams = await searchParams;
  const { filters, sort } = parseCatalogParams(rawParams);
  const catalogData = await loadCatalogData(
    filters,
    sort,
    parsePage(rawParams.page),
    PAGE_SIZE,
    // Без явного вибору сортування пошуковий запит впорядковує курси за релевантністю.
    { relevance: !(typeof rawParams.sort === "string" && rawParams.sort !== "") },
  );

  if (catalogData.status === "unavailable") {
    return <DataUnavailable />;
  }

  if (filters.category && !catalogData.categories.includes(filters.category)) notFound();
  const coursesPage = catalogData;
  // Перші 5 найбільших категорій (уже відсортовані за кількістю курсів); обрану категорію лишаємо видимою.
  const allCategories = coursesPage.categories;
  const topCategories = allCategories.slice(0, 5);
  const visibleCategories =
    filters.category && !topCategories.includes(filters.category)
      ? [...topCategories, filters.category]
      : topCategories;
  const extraCategories = allCategories.filter((c) => !visibleCategories.includes(c));

  return (
    <PageShell width="wide">
      <Breadcrumbs items={filters.category ? [{ label: "Categories", href: "/categories" }, { label: filters.category }] : [{ label: "Catalog" }]} />
      <header className="mb-8 flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase leading-normal tracking-wide text-brand">
          {filters.category ? "Category" : "Catalog"}
        </p>
        <h1 className="font-display text-4xl leading-[1.1] text-brand sm:text-5xl lg:text-[60px]">
          {filters.category ?? "Find what moves you forward."}
        </h1>
        <p className="max-w-2xl text-lg leading-normal text-muted">
          {coursesPage.totalItems} ways to learn something new. One next step that’s yours.
        </p>
        <div className="mt-3 flex max-w-[800px] items-center gap-3 rounded-full bg-surface p-2 pl-5 shadow-card">
          <Search aria-hidden="true" className="size-5 shrink-0 text-brand" />
          <input
            aria-label="Search courses"
            className="min-w-0 flex-1 !border-0 !bg-transparent !p-0 text-sm outline-none"
            defaultValue={filters.search ?? ""}
            form="catalog-filters"
            name="search"
            placeholder="Search courses, skills or instructors"
            type="search"
          />
          <button className={buttonClassName()} form="catalog-filters" type="submit">
            Search courses
          </button>
        </div>
      </header>

      <Panel as="div" className="p-5 shadow-float sm:p-6">
        <form action="/catalog" id="catalog-filters" method="get" aria-label="Filter courses">
          {filters.discounted && <input type="hidden" name="discount" value="1" />}
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-display text-2xl text-foreground">Filters</h2>
            <Link className="text-[13px] font-semibold text-brand hover:text-brand-strong" href="/catalog">
              Reset all
            </Link>
          </div>

          <fieldset className="mt-5">
            <legend className="mb-3 text-sm font-semibold text-foreground">Category</legend>
            <div className="flex flex-wrap gap-2.5">
              {[{ value: "", label: "All categories" }, ...visibleCategories.map((c) => ({ value: c, label: c }))].map((item) => (
                <label key={item.value}>
                  <input
                    className="peer sr-only"
                    defaultChecked={(filters.category ?? "") === item.value}
                    name="category"
                    type="radio"
                    value={item.value}
                  />
                  <span className="block cursor-pointer rounded-full border border-line bg-surface-muted px-[18px] py-[9px] text-[13px] text-foreground transition-colors duration-200 active:scale-95 hover:border-brand peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:font-semibold peer-checked:text-brand peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-brand">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
            {extraCategories.length > 0 && (
              <details className="group mt-3">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-[13px] font-medium text-brand hover:border-brand [&::-webkit-details-marker]:hidden">
                  More ({extraCategories.length})
                  <ChevronDown aria-hidden="true" className="size-3.5 transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {extraCategories.map((category) => (
                    <label key={category}>
                      <input
                        className="peer sr-only"
                        defaultChecked={filters.category === category}
                        name="category"
                        type="radio"
                        value={category}
                      />
                      <span className="block cursor-pointer rounded-full border border-line bg-surface-muted px-[18px] py-[9px] text-[13px] text-foreground transition-colors duration-200 active:scale-95 hover:border-brand peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:font-semibold peer-checked:text-brand peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-brand">
                        {category}
                      </span>
                    </label>
                  ))}
                </div>
              </details>
            )}
          </fieldset>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Type">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.type ?? ""} name="type">
                <option value="">Free &amp; paid</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </Field>
            <Field label="Level">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.level ?? ""} name="level">
                <option value="">Any level</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </Field>
            <Field label="Duration">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.durationBucket ?? ""} name="duration">
                <option value="">Any duration</option>
                <option value="under5">Under 5 hours</option>
                <option value="5to20">5-20 hours</option>
                <option value="over20">Over 20 hours</option>
              </select>
            </Field>
            <Field label="Rating">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.ratingBucket ?? ""} name="rating">
                <option value="">Any rating</option>
                <option value="9to10">4.5–5</option>
                <option value="8to9">4–4.5</option>
                <option value="7to8">3.5–4</option>
              </select>
            </Field>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[13px] text-muted">Not sure where to start? Try a beginner-friendly course.</p>
            <button className={buttonClassName({ size: "lg" })} type="submit">
              Apply filters
            </button>
          </div>
        </form>
      </Panel>

      <div className="mb-5 mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          Showing <strong className="font-semibold text-foreground">{coursesPage.courses.length}</strong> of{" "}
          <strong className="font-semibold text-foreground">{coursesPage.totalItems}</strong> courses
        </p>
        <label className="flex items-center gap-2 text-[13px] text-muted">
          Sort by
          <select className="!rounded-full !py-2 text-[13px]" defaultValue={sort} form="catalog-filters" name="sort">
            <option value="popular">Most popular</option>
            <option value="rating">Highest rated</option>
            <option value="name">Title (A-Z)</option>
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>

      {coursesPage.courses.length === 0 ? (
        <EmptyState
          title="No courses found"
          action={
            <Link className={buttonClassName()} href="/catalog">
              Reset filters
            </Link>
          }
        >
          Change the filters or reset your search.
        </EmptyState>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {coursesPage.courses.map((course) => (
            <CourseTile course={toTileCourse(course)} headingLevel="h2" key={course.id} />
          ))}
        </div>
      )}

      <Pagination
        buildHref={(page) => pageHref(rawParams, page)}
        label="Catalog pages"
        page={coursesPage.page}
        totalPages={coursesPage.totalPages}
        className="mt-10 justify-center"
      />
    </PageShell>
  );
}
