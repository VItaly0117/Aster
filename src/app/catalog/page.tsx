import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadCatalogData } from "@/lib/catalog-data";
import { parseCatalogParams } from "@/lib/catalog-query";
import { sortCategoryNames } from "@/lib/categories";
import { CourseCard } from "@/components/course-card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Course catalog", description: "Search, filters and curated lists of online courses." };

const PAGE_SIZE = 12;

type CatalogSearchParams = Record<string, string | string[] | undefined>;

const quickLinks = [
  { label: "All", href: "/catalog" },
  { label: "Free", href: "/catalog?type=free" },
  { label: "Paid", href: "/catalog?type=paid" },
  { label: "New", href: "/catalog?sort=newest" },
  { label: "Popular", href: "/catalog?sort=popular" },
  { label: "On sale", href: "/catalog?discount=1" },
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
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Course catalog</h1>
      <p className="mt-4 text-muted-strong">
        The catalog is temporarily unavailable. Please try again later.
      </p>
    </main>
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
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={filters.category ? [{ label: "Categories", href: "/categories" }, { label: filters.category }] : [{ label: "Catalog" }]} />
      <h1 className="text-3xl font-semibold">Course catalog</h1>

      <Link className="mt-4 inline-block underline" href="/categories">All categories</Link>
      {filters.category ? <p className="mt-4">Category: {filters.category}</p> : null}

      <nav aria-label="Quick filters" className="mt-6 flex flex-wrap gap-3">
        {quickLinks.map((link) => (
          <Link
            className="rounded-md border border-line-strong px-3 py-2 text-sm underline"
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <form action="/catalog" className="mt-8 rounded-card border border-line p-4" method="get">
        {filters.discounted && <input type="hidden" name="discount" value="1" />}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-medium">Search</span>
            <input
              className="rounded-md border border-line-strong px-3 py-2"
              defaultValue={filters.search ?? ""}
              name="search"
              placeholder="Title, instructor or category"
              type="search"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Category</span>
            <select
              className="rounded-md border border-line-strong px-3 py-2"
              defaultValue={filters.category ?? ""}
              name="category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Course type</span>
            <select
              className="rounded-md border border-line-strong px-3 py-2"
              defaultValue={filters.type ?? ""}
              name="type"
            >
              <option value="">All types</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Level</span>
            <select
              className="rounded-md border border-line-strong px-3 py-2"
              defaultValue={filters.level ?? ""}
              name="level"
            >
              <option value="">All levels</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Duration</span>
            <select
              className="rounded-md border border-line-strong px-3 py-2"
              defaultValue={filters.durationBucket ?? ""}
              name="duration"
            >
              <option value="">Any</option>
              <option value="under5">Under 5 hours</option>
              <option value="5to20">5-20 hours</option>
              <option value="over20">Over 20 hours</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Rating</span>
            <select
              className="rounded-md border border-line-strong px-3 py-2"
              defaultValue={filters.ratingBucket ?? ""}
              name="rating"
            >
              <option value="">Any</option>
              <option value="9to10">4,5–5</option>
              <option value="8to9">4–4,5</option>
              <option value="7to8">3,5–4</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Sort by</span>
            <select
              className="rounded-md border border-line-strong px-3 py-2"
              defaultValue={sort}
              name="sort"
            >
              <option value="popular">Most popular</option>
              <option value="rating">Highest rated</option>
              <option value="name">Title (A-Z)</option>
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button className="rounded-md bg-brand-strong px-4 py-2 text-white" type="submit">
            Apply
          </button>
          <Link className="rounded-md border border-line-strong px-4 py-2 underline" href="/catalog">
            Reset
          </Link>
        </div>
      </form>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-strong">Courses found: {coursesPage.totalItems}</p>
      </div>

      {coursesPage.courses.length === 0 ? (
        <p className="mt-8 rounded-card border border-line p-8 text-center">
          No courses found
        </p>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {coursesPage.courses.map((course) => (
            <CourseCard course={course} key={course.id} />
          ))}
        </div>
      )}

      {coursesPage.totalPages > 1 ? (
        <nav aria-label="Catalog pages" className="mt-8 flex items-center justify-center gap-4">
          {coursesPage.hasPrev ? (
            <Link className="underline" href={pageHref(rawParams, coursesPage.page - 1)}>
              Previous
            </Link>
          ) : (
            <span className="text-muted">Previous</span>
          )}
          <span>
            Page {coursesPage.page} of {coursesPage.totalPages}
          </span>
          {coursesPage.hasNext ? (
            <Link className="underline" href={pageHref(rawParams, coursesPage.page + 1)}>
              Next
            </Link>
          ) : (
            <span className="text-muted">Next</span>
          )}
        </nav>
      ) : null}
    </main>
  );
}
