import Link from "next/link";
import { categoryCatalogHref } from "@/lib/category-links";
import { sortCategoryNames } from "@/lib/categories";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface CourseCardData {
  id: string;
  title: string;
  shortDescription: string;
  imageUrl: string | null;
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

function formatPrice(price: number): string {
  if (price === 0) {
    return "Безкоштовно";
  }

  return `${new Intl.NumberFormat("uk-UA").format(price)} грн`;
}

function CourseCard({ course }: { course: CourseCardData }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800 dark:bg-slate-900">
      {course.imageUrl ? (
        <div
          aria-label={`Обкладинка курсу «${course.title}»`}
          className="aspect-[16/9] bg-slate-200 bg-cover bg-center dark:bg-slate-800"
          role="img"
          style={{ backgroundImage: `url(${JSON.stringify(course.imageUrl)})` }}
        />
      ) : (
        <div className="flex aspect-[16/9] items-end bg-blue-700 p-5 text-4xl font-bold text-blue-100 dark:bg-blue-800">
          {course.title.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-blue-700 dark:text-blue-300">
            {formatPrice(course.price)}
          </span>
          {course.category ? (
            <span className="text-slate-500 dark:text-slate-400">{course.category.name}</span>
          ) : null}
        </div>
        <h3 className="mt-4 text-xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
          <Link
            className="outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            href={`/courses/${course.id}`}
          >
            {course.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {course.shortDescription}
        </p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-6 text-sm text-slate-500 dark:text-slate-400">
          <span>{course.instructor?.fullName ?? "Команда платформи"}</span>
          <span className="text-right">
            {course.ratingAvg > 0 ? `${(course.ratingAvg / 2).toFixed(1)} / 5 (${course.ratingCount} відгуків)` : "Новий курс"}
            <br />
            {new Intl.NumberFormat("uk-UA").format(course.studentsCount)} слухачів
          </span>
        </div>
      </div>
    </article>
  );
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
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Курси з’являться тут після підключення бази даних.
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
      <header className="border-b border-slate-200 bg-slate-50/95 dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:h-20 lg:flex-row lg:items-center lg:gap-6 lg:py-0">
          <Link className="shrink-0 text-lg font-black tracking-tight" href="/">
            Prometheus-клон
          </Link>
          <nav
            aria-label="Головна навігація"
            className="flex items-center gap-5 text-sm font-semibold lg:ml-auto lg:whitespace-nowrap"
          >
            <Link className="hover:text-blue-700 dark:hover:text-blue-300" href="/catalog">
              Каталог
            </Link>
            <Link className="hover:text-blue-700 dark:hover:text-blue-300" href="/login">
              Увійти
            </Link>
            <Link
              className="rounded-xl bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 active:translate-y-px dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
              href="/register"
            >
              Зареєструватися
            </Link>
          </nav>
          <label className="relative block w-full lg:w-64">
            <span className="sr-only">Пошук курсів</span>
            <input
              aria-describedby="search-helper"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-950 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:placeholder:text-slate-400"
              placeholder="Пошук курсів"
              readOnly
              type="search"
            />
            <span className="sr-only" id="search-helper">
              Пошук буде доступний у наступній версії.
            </span>
          </label>
        </div>
      </header>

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
              <Link
                className="mt-8 inline-flex rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800 active:translate-y-px dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                href="/catalog"
              >
                Каталог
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
                Категорії з’являться тут після підключення бази даних.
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

      <footer className="border-t border-slate-800 bg-slate-950 px-4 py-12 text-slate-300 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <p className="text-lg font-black text-white">Prometheus-клон</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
              Навчальний веб-застосунок для онлайн-освіти та професійного розвитку.
            </p>
          </div>
          <div>
            <h2 className="font-bold text-white">Навігація</h2>
            <nav
              aria-label="Навігація у футері"
              className="mt-4 flex flex-col items-start gap-3 text-sm"
            >
              <Link className="hover:text-white" href="/catalog">
                Каталог
              </Link>
              <Link className="hover:text-white" href="/login">
                Увійти
              </Link>
              <Link className="hover:text-white" href="/register">
                Зареєструватися
              </Link>
            </nav>
          </div>
          <div>
            <h2 className="font-bold text-white">Контакти</h2>
            <address className="mt-4 space-y-2 text-sm not-italic text-slate-400">
              <p>hello@prometheus-clone.local</p>
              <p>+380 (00) 000-00-00</p>
            </address>
          </div>
        </div>
      </footer>
    </div>
  );
}
