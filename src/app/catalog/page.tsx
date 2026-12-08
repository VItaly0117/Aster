import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseTile, toTileCourse } from "@/components/course-tile";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { Pagination } from "@/components/ui/pagination";
import { loadCatalogData } from "@/lib/catalog-data";
import { parseCatalogParams } from "@/lib/catalog-query";
import { sortCategoryNames } from "@/lib/categories";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { buttonClassName, cx } from "@/lib/ui-variants";

export const dynamic = "force-dynamic";
export const metadata = { title: "Course catalog", description: "Search, filters and curated lists of online courses." };

const PAGE_SIZE = 12;

type CatalogSearchParams = Record<string, string | string[] | undefined>;

// Швидкі фільтри: чипи-«пілюлі» як на головній. isActive показує, який із них зараз обрано.
const quickLinks = [
  { label: "All", href: "/catalog", isActive: (p: CatalogSearchParams) => Object.keys(p).filter((k) => p[k] !== undefined && p[k] !== "").length === 0 },
  { label: "Free", href: "/catalog?type=free", isActive: (p: CatalogSearchParams) => p.type === "free" },
  { label: "Paid", href: "/catalog?type=paid", isActive: (p: CatalogSearchParams) => p.type === "paid" },
  { label: "New", href: "/catalog?sort=newest", isActive: (p: CatalogSearchParams) => p.sort === "newest" },
  { label: "Popular", href: "/catalog?sort=popular", isActive: (p: CatalogSearchParams) => p.sort === "popular" },
  { label: "On sale", href: "/catalog?discount=1", isActive: (p: CatalogSearchParams) => p.discount === "1" },
];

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
  const categories = sortCategoryNames(catalogData.categories);

  return (
    <PageShell width="wide">
      <Breadcrumbs items={filters.category ? [{ label: "Categories", href: "/categories" }, { label: filters.category }] : [{ label: "Catalog" }]} />
      <PageHeading
        eyebrow={filters.category ? "Category" : "Catalog"}
        title={filters.category ?? "Course catalog"}
        description="Browse free and paid courses by topic, level and duration, then start learning at your own pace."
        actions={
          <Link className={buttonClassName({ variant: "secondary" })} href="/categories">
            All categories
          </Link>
        }
      />

      <nav aria-label="Quick filters" className="mb-6 flex flex-wrap gap-2.5">
        {quickLinks.map((link) => {
          const active = link.isActive(rawParams);
          return (
            <Link
              aria-current={active ? "true" : undefined}
              className={cx(
                "rounded-full border px-[18px] py-[9px] text-[13px] font-semibold leading-normal",
                active
                  ? "border-brand bg-brand-fill text-white"
                  : "border-line bg-surface text-foreground hover:border-brand hover:text-brand",
              )}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <Panel as="div" className="p-5 shadow-float lg:p-6">
        <form action="/catalog" method="get" aria-label="Filter courses">
          {filters.discounted && <input type="hidden" name="discount" value="1" />}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Search" className="sm:col-span-2">
              <input
                className={FIELD_CONTROL_CLASS}
                defaultValue={filters.search ?? ""}
                name="search"
                placeholder="Title, instructor or category"
                type="search"
              />
            </Field>

            <Field label="Category">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.category ?? ""} name="category">
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Course type">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.type ?? ""} name="type">
                <option value="">All types</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </Field>

            <Field label="Level">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.level ?? ""} name="level">
                <option value="">All levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </Field>

            <Field label="Duration">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.durationBucket ?? ""} name="duration">
                <option value="">Any</option>
                <option value="under5">Under 5 hours</option>
                <option value="5to20">5-20 hours</option>
                <option value="over20">Over 20 hours</option>
              </select>
            </Field>

            <Field label="Rating">
              <select className={FIELD_CONTROL_CLASS} defaultValue={filters.ratingBucket ?? ""} name="rating">
                <option value="">Any</option>
                <option value="9to10">4.5–5</option>
                <option value="8to9">4–4.5</option>
                <option value="7to8">3.5–4</option>
              </select>
            </Field>

            <Field label="Sort by">
              <select className={FIELD_CONTROL_CLASS} defaultValue={sort} name="sort">
                <option value="popular">Most popular</option>
                <option value="rating">Highest rated</option>
                <option value="name">Title (A-Z)</option>
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </Field>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button className={buttonClassName()} type="submit">
              Apply
            </button>
            <Link className={buttonClassName({ variant: "secondary" })} href="/catalog">
              Reset
            </Link>
          </div>
        </form>
      </Panel>

      <p className="mb-5 mt-8 text-sm text-muted" aria-live="polite">
        Courses found: <strong className="font-semibold text-foreground">{coursesPage.totalItems}</strong>
      </p>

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
