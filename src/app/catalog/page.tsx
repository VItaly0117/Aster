import Link from "next/link";
import { notFound } from "next/navigation";
import { filterCourses, sortCourses } from "@/lib/catalog";
import { loadCatalogData } from "@/lib/catalog-data";
import { parseCatalogParams } from "@/lib/catalog-query";
import { sortCategoryNames } from "@/lib/categories";
import { formatDuration, formatLevel, formatPrice } from "@/lib/format";
import { paginate } from "@/lib/pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

type CatalogSearchParams = Record<string, string | string[] | undefined>;

const quickLinks = [
  { label: "Усі", href: "/catalog" },
  { label: "Безкоштовні", href: "/catalog?type=free" },
  { label: "Платні", href: "/catalog?type=paid" },
  { label: "Нові", href: "/catalog?sort=newest" },
  { label: "Популярні", href: "/catalog?sort=popular" },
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
      <h1 className="text-3xl font-semibold">Каталог курсів</h1>
      <p className="mt-4 text-slate-600">
        Каталог тимчасово недоступний. Спробуйте відкрити сторінку пізніше.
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
  const catalogData = await loadCatalogData();

  if (catalogData.status === "unavailable") {
    return <DataUnavailable />;
  }

  const { filters, sort } = parseCatalogParams(rawParams);
  if (filters.category && !catalogData.categories.includes(filters.category)) notFound();
  const filteredCourses = filterCourses(catalogData.courses, filters);
  const sortedCourses = sortCourses(filteredCourses, sort);
  const coursesPage = paginate(sortedCourses, parsePage(rawParams.page), PAGE_SIZE);
  const categories = sortCategoryNames(catalogData.categories);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Каталог курсів</h1>

      <Link className="mt-4 inline-block underline" href="/categories">Усі категорії</Link>
      {filters.category ? <p className="mt-4">Категорія: {filters.category}</p> : null}

      <nav aria-label="Швидкі фільтри" className="mt-6 flex flex-wrap gap-3">
        {quickLinks.map((link) => (
          <Link
            className="rounded-md border border-slate-300 px-3 py-2 text-sm underline"
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <form action="/catalog" className="mt-8 rounded-lg border border-slate-200 p-4" method="get">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-medium">Пошук</span>
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              defaultValue={filters.search ?? ""}
              name="search"
              placeholder="Назва, викладач або категорія"
              type="search"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Категорія</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              defaultValue={filters.category ?? ""}
              name="category"
            >
              <option value="">Усі категорії</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Тип курсу</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              defaultValue={filters.type ?? ""}
              name="type"
            >
              <option value="">Усі типи</option>
              <option value="free">Безкоштовні</option>
              <option value="paid">Платні</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Рівень</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              defaultValue={filters.level ?? ""}
              name="level"
            >
              <option value="">Усі рівні</option>
              <option value="BEGINNER">Початковий</option>
              <option value="INTERMEDIATE">Середній</option>
              <option value="ADVANCED">Просунутий</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Тривалість</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              defaultValue={filters.durationBucket ?? ""}
              name="duration"
            >
              <option value="">Будь-яка</option>
              <option value="under5">До 5 годин</option>
              <option value="5to20">5-20 годин</option>
              <option value="over20">Понад 20 годин</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Рейтинг</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              defaultValue={filters.ratingBucket ?? ""}
              name="rating"
            >
              <option value="">Будь-який</option>
              <option value="9to10">4,5–5</option>
              <option value="8to9">4–4,5</option>
              <option value="7to8">3,5–4</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Сортування</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              defaultValue={sort}
              name="sort"
            >
              <option value="popular">За популярністю</option>
              <option value="rating">За рейтингом</option>
              <option value="name">За назвою</option>
              <option value="newest">Спочатку нові</option>
              <option value="price-asc">Ціна: від нижчої</option>
              <option value="price-desc">Ціна: від вищої</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button className="rounded-md bg-blue-700 px-4 py-2 text-white" type="submit">
            Застосувати
          </button>
          <Link className="rounded-md border border-slate-300 px-4 py-2 underline" href="/catalog">
            Скинути
          </Link>
        </div>
      </form>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-600">Знайдено курсів: {coursesPage.totalItems}</p>
      </div>

      {coursesPage.items.length === 0 ? (
        <p className="mt-8 rounded-lg border border-slate-200 p-8 text-center">
          Курсів не знайдено
        </p>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {coursesPage.items.map((course) => (
            <article className="rounded-lg border border-slate-200 p-5" key={course.id}>
              <p className="text-sm text-slate-500">{course.categoryName || "Без категорії"}</p>
              <h2 className="mt-2 text-xl font-semibold">
                <Link className="underline" href={`/courses/${course.id}`}>
                  {course.title}
                </Link>
              </h2>
              <p className="mt-3 text-sm text-slate-600">{course.description}</p>
              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt>Викладач</dt>
                  <dd className="text-right">{course.instructorName || "Не вказано"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Рівень</dt>
                  <dd>{formatLevel(course.level)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Тривалість</dt>
                  <dd>{formatDuration(course.durationHours)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Рейтинг</dt>
                  <dd>{(course.ratingAvg / 2).toFixed(1)} / 5 ({course.ratingCount ?? 0} відгуків)</dd>
                </div>
                <div className="flex justify-between gap-3 font-medium">
                  <dt>Вартість</dt>
                  <dd>{formatPrice(course.price)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}

      {coursesPage.totalPages > 1 ? (
        <nav aria-label="Сторінки каталогу" className="mt-8 flex items-center justify-center gap-4">
          {coursesPage.hasPrev ? (
            <Link className="underline" href={pageHref(rawParams, coursesPage.page - 1)}>
              Попередня
            </Link>
          ) : (
            <span className="text-slate-400">Попередня</span>
          )}
          <span>
            Сторінка {coursesPage.page} з {coursesPage.totalPages}
          </span>
          {coursesPage.hasNext ? (
            <Link className="underline" href={pageHref(rawParams, coursesPage.page + 1)}>
              Наступна
            </Link>
          ) : (
            <span className="text-slate-400">Наступна</span>
          )}
        </nav>
      ) : null}
    </main>
  );
}
