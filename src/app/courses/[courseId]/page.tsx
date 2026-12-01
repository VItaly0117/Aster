import { Breadcrumbs } from "@/components/breadcrumbs";
import Image from "next/image";
import { ChevronDown, CircleCheck } from "lucide-react";
import { ImagePlaceholder } from "@/components/image-placeholder";
import { PriceTag } from "@/components/price-tag";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageShell, Panel } from "@/components/ui/page";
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
import { hasReviewProgress } from "@/lib/review-eligibility";
import { formatCount } from "@/lib/plural";
import { SimilarCourses } from "./similar-courses";
import { buttonClassName } from "@/lib/ui-variants";

const REVIEW_FORMS: [string, string] = ["review", "reviews"];

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ courseId: string }> }) {
  const result = await getCourse((await params).courseId);
  return result.status === "success" && result.course
    ? { title: result.course.title, description: result.course.shortDescription }
    : { title: "Course", description: "Information about this course." };
}

const COURSE_LEVEL_LABELS: Record<CourseLevel, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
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
    <PageShell width="reading">
      <EmptyState
        title="Course data is temporarily unavailable"
        action={
          <Link className={buttonClassName()} href="/catalog">
            Back to the catalog
          </Link>
        }
      >
        We could not load the course. Please try again later.
      </EmptyState>
    </PageShell>
  );
}

const CTA = buttonClassName({ size: "lg", fullWidth: true });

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
  let canReview = false;
  if (currentUser) {
    try {
      existingEnrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: currentUser.id, courseId } },
        select: { id: true, status: true },
      });
      if (existingEnrollment) {
        const completedLessons = await prisma.lessonCompletion.count({
          where: { userId: currentUser.id, lesson: { module: { courseId } } },
        });
        canReview = hasReviewProgress({ enrollmentStatus: existingEnrollment.status, completedLessons });
      }
    } catch {
      return <DataUnavailable />;
    }
  }
  const categoryName = course.category?.name ?? "Uncategorized";
  const categoryHref = course.category
    ? `/catalog?category=${encodeURIComponent(course.category.name)}`
    : "/catalog";
  const firstLessonId = course.modules[0]?.lessons[0]?.id;
  const jsonLd = courseStructuredData(
    { ...course, instructorName: course.instructor?.fullName },
    resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL, VERCEL_URL: process.env.VERCEL_URL }),
  );

  const priceProps = { price: course.price, discountPrice: course.isDiscounted ? course.discountPrice : null };
  const lessonCount = course.modules.reduce((total, courseModule) => total + courseModule.lessons.length, 0);
  const facts: [string, React.ReactNode][] = [
    ["Instructor", course.instructor?.fullName ?? "Not specified"],
    ["Category", categoryName],
    ["Level", COURSE_LEVEL_LABELS[course.level]],
    ["Duration", `${course.durationHours} hours`],
    ["Modules", course.modules.length],
    ["Lessons", lessonCount],
    ["Course type", formatCourseType(course.price)],
  ];

  return (
    <PageShell width="wide">
      {/* schema.org Course для пошукових систем; serializeJsonLd екранує "<" (див. Next docs json-ld.md). */}
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <Breadcrumbs items={[{ label: "Catalog", href: "/catalog" }, { label: categoryName, href: categoryHref }, { label: course.title }]} />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="min-w-0">
          <article className="flex flex-col gap-10">
            <header className="flex flex-col gap-4">
              <Link className="w-fit" href={categoryHref}>
                <Badge tone="brand" className="px-3 py-1.5 text-[11px] font-semibold">
                  {categoryName}
                </Badge>
              </Link>
              <h1 className="font-serif text-4xl leading-[1.1] text-foreground lg:text-[48px]">{course.title}</h1>
              <p className="max-w-2xl text-lg leading-normal text-muted">{course.shortDescription}</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                <li>
                  <span aria-hidden="true" className="text-star">★</span>{" "}
                  <span className="font-semibold text-foreground">
                    {(course.ratingAvg / 2).toFixed(1)} / 5 ({formatCount(course.ratingCount, REVIEW_FORMS)})
                  </span>
                </li>
                <li>
                  <span className="font-semibold text-foreground">{new Intl.NumberFormat("en-GB").format(course.studentsCount)}</span> students
                </li>
                <li>{COURSE_LEVEL_LABELS[course.level]}</li>
                <li>{course.durationHours} hours</li>
              </ul>
            </header>

            <div
              className="relative h-[260px] overflow-hidden rounded-panel sm:h-[360px]"
              role={course.imageUrl ? "img" : undefined}
              aria-label={course.imageUrl ? `Course image: ${course.title}` : undefined}
            >
              {course.imageUrl ? (
                <Image alt="" className="object-cover" fill sizes="(min-width: 1024px) 760px, 100vw" src={course.imageUrl} unoptimized={/^https?:/.test(course.imageUrl)} />
              ) : (
                <ImagePlaceholder category={`${categoryName} ${course.title}`} seed={course.id} />
              )}
            </div>

            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="font-serif text-3xl text-foreground">About this course</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-7 text-muted-strong">{course.fullDescription}</p>
            </section>

            <section aria-labelledby="learn-heading">
              <h2 id="learn-heading" className="font-serif text-3xl text-foreground">What you will learn</h2>
              {course.learningOutcomes.length > 0 ? (
                <ul className="mt-5 grid gap-4 rounded-card bg-brand-soft p-6 sm:grid-cols-2">
                  {course.learningOutcomes.map((outcome) => (
                    <li className="flex gap-3 text-sm leading-normal text-foreground" key={outcome}>
                      <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-muted">Learning outcomes have not been added yet.</p>
              )}
            </section>

            <section aria-labelledby="syllabus-heading">
              <h2 id="syllabus-heading" className="font-serif text-3xl text-foreground">Course syllabus</h2>
              {course.modules.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {course.modules.map((courseModule, index) => (
                    <details className="group rounded-card bg-white shadow-card" key={courseModule.id} open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                        <span className="font-semibold text-foreground">{courseModule.title}</span>
                        <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
                          {courseModule.lessons.length} {courseModule.lessons.length === 1 ? "lesson" : "lessons"}
                          <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
                        </span>
                      </summary>
                      {courseModule.lessons.length > 0 ? (
                        <ul className="list-disc space-y-2 border-t border-line-soft px-5 py-4 pl-10 text-sm text-muted-strong marker:text-brand">
                          {courseModule.lessons.map((lesson) => (
                            <li key={lesson.id}>{lesson.title}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="border-t border-line-soft px-5 py-4 text-sm text-muted">This module has no lessons yet.</p>
                      )}
                    </details>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-muted">The course syllabus has not been added yet.</p>
              )}
            </section>
          </article>

          <ReviewsSection courseId={courseId} user={currentUser} enrolled={Boolean(existingEnrollment)} canReview={canReview} firstLessonHref={firstLessonId ? `/courses/${course.id}/lessons/${firstLessonId}` : null} page={Number(query.reviewsPage)} status={query.review} />
        </div>

        <aside className="lg:sticky lg:top-6">
          <Panel as="div" className="p-6 shadow-float">
            <p className="font-serif text-4xl leading-none text-foreground">
              <PriceTag {...priceProps} />
            </p>
            <div className="mt-5">
              {!currentUser ? (
                <Link className={CTA} href={`/login?callbackUrl=${encodeURIComponent(`/courses/${course.id}`)}`}>
                  Enroll in course
                </Link>
              ) : existingEnrollment ? (
                <Link className={CTA} href={firstLessonId ? `/courses/${course.id}/lessons/${firstLessonId}` : "/dashboard"}>
                  Continue learning
                </Link>
              ) : course.price > 0 ? (
                <Link className={CTA} href={`/courses/${course.id}/payment`}>
                  Enroll in course (demo payment)
                </Link>
              ) : (
                <EnrollButton courseId={course.id} />
              )}
            </div>
            <dl className="mt-6 divide-y divide-line-soft text-sm">
              {facts.map(([label, value]) => (
                <div className="flex items-center justify-between gap-4 py-3" key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </aside>
      </div>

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
    </PageShell>
  );
}
