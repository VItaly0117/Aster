import Link from "next/link";
import { CourseCard } from "@/components/course-card";
import { mapCourseRow } from "@/lib/catalog-data";
import { categoryCatalogHref } from "@/lib/category-links";
import { sortCategoryNames } from "@/lib/categories";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "Онлайн-курси українською", description: "Знайдіть курс, оберіть напрям і навчайтеся у власному темпі." };

interface CourseCardData {
  id: string;
  title: string;
  shortDescription: string;
  imageUrl: string | null;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  durationHours: number;
  createdAt: Date;
  price: number;
  ratingAvg: number;
  ratingCount: number;
  studentsCount: number;
  category: { name: string } | null;
  instructor: { fullName: string } | null;
}

const courseCardSelect = {
  id: true,
  title: true,
  shortDescription: true,
  imageUrl: true,
  level: true,
  durationHours: true,
  createdAt: true,
  price: true,
  ratingAvg: true,
  ratingCount: true,
  studentsCount: true,
  category: { select: { name: true } },
  instructor: { select: { fullName: true } },
} as const;

const courseGridSpans = [
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-4",
  "lg:col-span-5",
];

async function getPopularCourses(): Promise<CourseCardData[]> {
  try {
    return await prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { studentsCount: "desc" },
      take: 6,
      select: courseCardSelect,
    });
  } catch {
    return [];
  }
}

async function getCategories(): Promise<string[]> {
  try {
    const categories = await prisma.category.findMany({
      select: { name: true },
    });

    return sortCategoryNames(categories.map(({ name }) => name));
  } catch {
    return [];
  }
}

async function getNewCourses(): Promise<CourseCardData[]> {
  try {
    return await prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: courseCardSelect,
    });
  } catch {
    return [];
  }
}

async function getFreeCourses(): Promise<CourseCardData[]> {
  try {
    return await prisma.course.findMany({
      where: { isPublished: true, price: 0 },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: courseCardSelect,
    });
  } catch {
    return [];
  }
}

async function getProfessionalPrograms(): Promise<CourseCardData[]> {
  try {
    return await prisma.course.findMany({
      where: { isPublished: true, price: { gt: 0 } },
      orderBy: { studentsCount: "desc" },
      take: 6,
      select: courseCardSelect,
    });
  } catch {
    return [];
  }
}

function CourseSection({
  id,
  title,
  description,
  courses,
  className = "",
}: {
  id: string;
  title: string;
  description: string;
  courses: CourseCardData[];
  className?: string;
}) {
  return (
    <section className={`px-4 py-16 sm:px-6 lg:py-24 ${className}`} id={id}>
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
          {title}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
          {description}
        </p>

        {courses.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
            {courses.map((course, index) => (
              <div
                className={`relative ${courseGridSpans[index] ?? "lg:col-span-4"}`}
                key={course.id}
              >
                <CourseCard course={mapCourseRow(course)} />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Курсів поки немає. Завітайте пізніше.
          </div>
        )}
      </div>
    </section>
  );
}

export default async function Home() {
  const [popularCourses, categories, newCourses, freeCourses, professionalPrograms] =
    await Promise.all([
      getPopularCourses(),
      getCategories(),
      getNewCourses(),
      getFreeCourses(),
      getProfessionalPrograms(),
    ]);

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">

      <main>
        <section className="px-4 py-12 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300">
                Навчання у власному темпі
              </p>
              <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl dark:text-slate-50">
                Знання, що допомагають рухатися далі
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                Обирайте практичні курси, навчайтеся онлайн і розвивайте навички для
                наступного професійного кроку.
              </p>
              {/* ТЗ, розділ 19: пошук курсів на головній — та сама GET-форма, що й у каталозі. */}
              <form action="/catalog" method="get" role="search" className="mt-8 flex max-w-xl flex-wrap gap-3">
                <label className="sr-only" htmlFor="home-search">Пошук курсів</label>
                <input
                  id="home-search"
                  name="search"
                  type="search"
                  placeholder="Наприклад, Python"
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800 active:translate-y-px dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                >
                  Знайти
                </button>
              </form>
              <Link className="mt-4 inline-block font-semibold text-blue-700 underline dark:text-blue-300" href="/catalog">
                Увесь каталог
              </Link>
            </div>
          </div>
        </section>

        <CourseSection
          className="border-t border-slate-200 dark:border-slate-800"
          courses={popularCourses}
          description="Курси, які зараз збирають найбільшу навчальну спільноту."
          id="popular-courses"
          title="Популярні курси"
        />

        <section className="bg-blue-50 px-4 py-16 sm:px-6 lg:py-20 dark:bg-slate-900">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Популярні категорії</h2>
            <p className="mt-3 max-w-2xl leading-7 text-slate-600 dark:text-slate-300">
              Почніть із теми, яка відповідає вашим цілям та інтересам.
            </p>
            {categories.length > 0 ? (
              <div className="mt-8 flex flex-wrap gap-3">
                {categories.map((category) => (
                  <Link
                    className="rounded-xl border border-blue-200 bg-white px-5 py-3 font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 active:translate-y-px dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300"
                    href={categoryCatalogHref(category)}
                    key={category}
                  >
                    {category}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-blue-300 px-6 py-8 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                Категорії незабаром з’являться тут.
              </div>
            )}
          </div>
        </section>

        <CourseSection
          courses={newCourses}
          description="Свіжі програми для тих, хто прагне вивчати актуальні теми."
          id="new-courses"
          title="Нові курси"
        />

        <CourseSection
          className="bg-slate-100 dark:bg-slate-900"
          courses={freeCourses}
          description="Навчайтеся без оплати та формуйте корисні навички крок за кроком."
          id="free-courses"
          title="Безкоштовні курси"
        />

        <CourseSection
          courses={professionalPrograms}
          description="Поглиблені платні програми з фокусом на практику та професійний розвиток."
          id="professional-programs"
          title="Професійні програми"
        />

        <section className="border-y border-slate-200 bg-blue-950 px-4 py-16 text-blue-50 sm:px-6 lg:py-24 dark:border-slate-800">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Відгуки</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-[1.2fr_0.8fr]">
              <figure className="rounded-2xl bg-blue-900 p-7 sm:p-9">
                <blockquote className="text-xl font-semibold leading-8 sm:text-2xl">
                  “Зручний формат допоміг поєднати навчання з роботою та одразу
                  застосувати нові знання у власному проєкті.”
                </blockquote>
                <figcaption className="mt-6 text-sm text-blue-200">
                  Олена Марченко, менеджерка проєктів
                </figcaption>
              </figure>
              <figure className="rounded-2xl border border-blue-800 p-7 sm:p-9">
                <blockquote className="text-lg font-semibold leading-8">
                  “Чітка структура уроків дала змогу повернутися до навчання після
                  тривалої перерви без зайвого стресу.”
                </blockquote>
                <figcaption className="mt-6 text-sm text-blue-200">
                  Андрій Коваль, фахівець з комунікацій
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6 lg:py-24">
          <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[0.7fr_1.3fr] md:items-start">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Про платформу</h2>
            <div className="max-w-3xl space-y-5 text-lg leading-8 text-slate-600 dark:text-slate-300">
              <p>
                Prometheus-клон створено як навчальну платформу, де якісні онлайн-курси
                легко знайти, пройти та завершити у зручному темпі.
              </p>
              <p>
                Ми прагнемо зробити професійний розвиток зрозумілим і доступним для
                людей з різним досвідом та навчальними цілями.
              </p>
            </div>
          </div>
        </section>
      </main>

    </div>
  );
}
