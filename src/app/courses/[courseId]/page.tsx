import { Breadcrumbs } from "@/components/breadcrumbs";
import { PriceTag } from "@/components/price-tag";
import { cache } from "react";
import type { CourseLevel } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollButton } from "@/app/courses/[courseId]/enroll-button";
import { getCurrentUser } from "@/lib/auth-guards";
import { formatCourseType } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { courseStructuredData, resolveBaseUrl } from "@/lib/seo";
import { ReviewsSection } from "./reviews-section";
import { formatCountUk } from "@/lib/plural";
import { SimilarCourses } from "./similar-courses";

const REVIEW_FORMS: [string, string, string] = ["відгук", "відгуки", "відгуків"];

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ courseId: string }> }) {
  const result = await getCourse((await params).courseId);
  return result.status === "success" && result.course
    ? { title: result.course.title, description: result.course.shortDescription }
    : { title: "Курс", description: "Інформація про навчальний курс." };
}

const COURSE_LEVEL_LABELS: Record<CourseLevel, string> = {
  BEGINNER: "Початковий",
  INTERMEDIATE: "Середній",
  ADVANCED: "Просунутий",
};

const getCourse = cache(async (courseId: string) => {
  try {
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        isPublished: true,
      },
      select: {
        id: true,
        isPublished: true,
        title: true,
        shortDescription: true,
        fullDescription: true,
        imageUrl: true,
        price: true,
        isDiscounted: true,
        discountPrice: true,
        level: true,
        durationHours: true,
        learningOutcomes: true,
        ratingAvg: true,
        ratingCount: true,
        studentsCount: true,
        // Потрібні для блоку «Схожі курси» (порівняння категорії та викладача).
        categoryId: true,
        instructorId: true,
        instructor: { select: { fullName: true } },
        category: { select: { name: true, slug: true } },
        modules: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            title: true,
            lessons: {
              orderBy: { orderIndex: "asc" },
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    return { status: "success" as const, course };
  } catch {
    return { status: "unavailable" as const };
  }
});

function DataUnavailable() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-semibold">Дані курсу тимчасово недоступні</h1>
      <p className="mt-3 text-slate-600">
        Не вдалося завантажити курс. Спробуйте відкрити сторінку пізніше.
      </p>
      <Link className="mt-6 inline-block text-blue-700 underline" href="/catalog">
        Повернутися до каталогу
      </Link>
    </main>
  );
}

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ reviewsPage?: string; review?: string }>;
}) {
  const { courseId } = await params;
  const currentUser = await getCurrentUser();
  const query = await searchParams;
  const result = await getCourse(courseId);

  if (result.status === "unavailable") {
    return <DataUnavailable />;
  }

  if (!result.course) {
    notFound();
  }

  const course = result.course;
  let existingEnrollment = null;
  if (currentUser) {
    try {
      existingEnrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: currentUser.id, courseId } },
        select: { id: true },
      });
    } catch {
      return <DataUnavailable />;
    }
  }
  const categoryName = course.category?.name ?? "Без категорії";
  const categoryHref = course.category
    ? `/catalog?category=${encodeURIComponent(course.category.name)}`
    : "/catalog";
  const firstLessonId = course.modules[0]?.lessons[0]?.id;
  const jsonLd = courseStructuredData(
    { ...course, instructorName: course.instructor?.fullName },
    resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL, VERCEL_URL: process.env.VERCEL_URL }),
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* schema.org Course для пошукових систем; serializeJsonLd екранує "<" (див. Next docs json-ld.md). */}
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <Breadcrumbs items={[{ label: "Каталог", href: "/catalog" }, { label: categoryName, href: categoryHref }, { label: course.title }]} />

      <article className="mt-8">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
          <div>
            <p className="text-sm font-medium text-blue-700">{categoryName}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {course.title}
            </h1>
            <p className="mt-4 text-lg leading-8 text-slate-700">
              {course.shortDescription}
            </p>
          </div>

          <aside className="rounded-lg border border-slate-200 p-5">
            <p className="text-2xl font-semibold"><PriceTag price={course.price} discountPrice={course.isDiscounted ? course.discountPrice : null} /></p>
            {!currentUser ? (
              <Link
                className="mt-4 block rounded-md bg-blue-700 px-4 py-3 text-center font-medium text-white"
                href={`/login?callbackUrl=${encodeURIComponent(`/courses/${course.id}`)}`}
              >
                Записатися на курс
              </Link>
            ) : existingEnrollment ? (
              <Link
                className="mt-4 block rounded-md bg-blue-700 px-4 py-3 text-center font-medium text-white"
                href={
                  firstLessonId
                    ? `/courses/${course.id}/lessons/${firstLessonId}`
                    : "/dashboard"
                }
              >
                Продовжити навчання
              </Link>
            ) : course.price > 0 ? (
              <Link className="mt-4 block rounded-md bg-blue-700 px-4 py-3 text-center font-medium text-white" href={`/courses/${course.id}/payment`}>
                Записатися на курс (демо-оплата)
              </Link>
            ) : (
              <EnrollButton courseId={course.id} />
            )}
          </aside>
        </div>

        {course.imageUrl ? (
          <div
            aria-label={`Зображення курсу «${course.title}»`}
            className="mt-8 aspect-[16/7] rounded-lg bg-slate-200 bg-cover bg-center"
            role="img"
            style={{ backgroundImage: `url(${JSON.stringify(course.imageUrl)})` }}
          />
        ) : null}

        <dl className="mt-8 grid gap-4 border-y border-slate-200 py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-sm text-slate-500">Викладач</dt>
            <dd className="mt-1 font-medium">
              {course.instructor?.fullName ?? "Не вказано"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Категорія</dt>
            <dd className="mt-1 font-medium">{categoryName}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Рівень</dt>
            <dd className="mt-1 font-medium">{COURSE_LEVEL_LABELS[course.level]}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Тривалість</dt>
            <dd className="mt-1 font-medium">{course.durationHours} годин</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Модулі</dt>
            <dd className="mt-1 font-medium">{course.modules.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Рейтинг</dt>
            <dd className="mt-1 font-medium">{(course.ratingAvg / 2).toFixed(1)} / 5 ({formatCountUk(course.ratingCount, REVIEW_FORMS)})</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Слухачі</dt>
            <dd className="mt-1 font-medium">
              {new Intl.NumberFormat("uk-UA").format(course.studentsCount)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Тип курсу</dt>
            <dd className="mt-1 font-medium">{formatCourseType(course.price)}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Вартість</dt>
            <dd className="mt-1 font-medium"><PriceTag price={course.price} discountPrice={course.isDiscounted ? course.discountPrice : null} /></dd>
          </div>
        </dl>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Про курс</h2>
          <p className="mt-4 whitespace-pre-line leading-7 text-slate-700">
            {course.fullDescription}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Чого навчиться студент</h2>
          {course.learningOutcomes.length > 0 ? (
            <ul className="mt-4 list-disc space-y-2 pl-6 text-slate-700">
              {course.learningOutcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-slate-600">Результати навчання ще не додані.</p>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Програма курсу</h2>
          {course.modules.length > 0 ? (
            <div className="mt-4 space-y-3">
              {course.modules.map((module, index) => (
                <details
                  className="rounded-lg border border-slate-200 p-4"
                  key={module.id}
                  open={index === 0}
                >
                  <summary className="cursor-pointer font-medium">{module.title}</summary>
                  {module.lessons.length > 0 ? (
                    <ol className="mt-4 list-decimal space-y-2 pl-6 text-slate-700">
                      {module.lessons.map((lesson) => (
                        <li key={lesson.id}>{lesson.title}</li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-4 text-sm text-slate-600">
                      У цьому модулі ще немає уроків.
                    </p>
                  )}
                </details>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-slate-600">Програму курсу ще не додано.</p>
          )}
        </section>
      </article>
      <ReviewsSection courseId={courseId} user={currentUser} enrolled={Boolean(existingEnrollment)} page={Number(query.reviewsPage)} status={query.review} />
      <SimilarCourses
        current={{
          id: course.id,
          categoryId: course.categoryId,
          instructorId: course.instructorId,
          level: course.level,
          price: course.price,
        }}
        userId={currentUser?.id}
      />
    </main>
  );
}
