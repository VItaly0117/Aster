import { Breadcrumbs } from "@/components/breadcrumbs";
import Image from "next/image";
import { Award, CalendarDays, Check, ChevronDown, Infinity as InfinityIcon, Info, Layers, Play, Video } from "lucide-react";
import { ImagePlaceholder } from "@/components/image-placeholder";
import { PriceTag } from "@/components/price-tag";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageShell, Panel } from "@/components/ui/page";
import { ViewTransition, cache } from "react";
import type { CourseLevel } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollButton } from "@/app/courses/[courseId]/enroll-button";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { courseStructuredData, resolveBaseUrl } from "@/lib/seo";
import { ReviewsSection } from "./reviews-section";
import { hasReviewProgress } from "@/lib/review-eligibility";
import { formatCount } from "@/lib/plural";
import { SimilarCourses } from "./similar-courses";
import { buttonClassName, type ButtonSize } from "@/lib/ui-variants";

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
        instructor: { select: { fullName: true, bio: true, photoUrl: true } },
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

function CourseEnrollCta({
  courseId,
  price,
  isLoggedIn,
  isEnrolled,
  firstLessonId,
  size = "lg",
  fullWidth = true,
}: {
  courseId: string;
  price: number;
  isLoggedIn: boolean;
  isEnrolled: boolean;
  firstLessonId?: string;
  size?: ButtonSize;
  fullWidth?: boolean;
}) {
  const className = buttonClassName({ size, fullWidth });
  if (!isLoggedIn) {
    return (
      <Link className={className} href={`/login?callbackUrl=${encodeURIComponent(`/courses/${courseId}`)}`}>
        Enroll in course
      </Link>
    );
  }
  if (isEnrolled) {
    return (
      <Link className={className} href={firstLessonId ? `/courses/${courseId}/lessons/${firstLessonId}` : "/dashboard"}>
        Continue learning
      </Link>
    );
  }
  if (price > 0) {
    return (
      <Link className={className} href={`/courses/${courseId}/payment`}>
        Enroll in course (demo payment)
      </Link>
    );
  }
  return <EnrollButton courseId={courseId} size={size} fullWidth={fullWidth} />;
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

  return (
    <PageShell width="wide" className="pb-28 lg:pb-14">
      {/* schema.org Course для пошукових систем; serializeJsonLd екранує "<" (див. Next docs json-ld.md). */}
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <Breadcrumbs items={[{ label: "Catalog", href: "/catalog" }, { label: categoryName, href: categoryHref }, { label: course.title }]} />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="min-w-0">
          <article className="flex flex-col gap-10">
            <header className="flex flex-col gap-4">
              <Link className="w-fit" href={categoryHref}>
                <Badge tone="brand" className="px-3 py-1.5 text-[11px] font-semibold uppercase">
                  {COURSE_LEVEL_LABELS[course.level]} friendly · {categoryName}
                </Badge>
              </Link>
              <ViewTransition name={`course-title-${course.id}`} share="morph" default="none">
                <h1 className="font-display text-4xl leading-[1.1] text-brand sm:text-5xl lg:text-[60px]">{course.title}</h1>
              </ViewTransition>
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

            <nav aria-label="Course sections" className="flex gap-1 overflow-x-auto rounded-full bg-surface p-1.5 text-sm shadow-card">
              {[
                ["#overview", "Overview"],
                ["#syllabus-heading", "Syllabus"],
                ["#instructor-heading", "Instructor"],
                ["#reviews", "Reviews"],
              ].map(([href, label], index) => (
                <a
                  key={href}
                  href={href}
                  className={index === 0 ? "shrink-0 rounded-full bg-brand-soft px-5 py-2.5 font-semibold text-brand" : "shrink-0 rounded-full px-5 py-2.5 text-muted hover:text-brand"}
                >
                  {label}
                </a>
              ))}
            </nav>

            <section id="overview" className="scroll-mt-6" aria-labelledby="about-heading">
              <h2 id="about-heading" className="font-display text-3xl text-foreground">About this course</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-7 text-muted-strong">{course.fullDescription}</p>
              <p className="mt-5 flex items-center gap-3 rounded-card bg-surface px-5 py-4 text-sm text-muted-strong shadow-card">
                <Info aria-hidden="true" className="size-5 shrink-0 text-brand" />
                All you need: a laptop, an internet connection, and a little curiosity.
              </p>
            </section>

            <section aria-labelledby="learn-heading">
              <h2 id="learn-heading" className="font-display text-3xl text-foreground">What you’ll take with you</h2>
              {course.learningOutcomes.length > 0 ? (
                <ul className="mt-5 grid gap-5 rounded-card bg-surface p-6 shadow-card sm:grid-cols-2">
                  {course.learningOutcomes.map((outcome) => (
                    <li className="flex gap-3 text-sm leading-normal text-foreground" key={outcome}>
                      <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-muted">Learning outcomes have not been added yet.</p>
              )}
            </section>

            <section aria-labelledby="syllabus-heading">
              <h2 id="syllabus-heading" className="scroll-mt-6 font-display text-3xl text-foreground">Your learning path</h2>
              <p className="mt-2 text-sm text-muted">
                {formatCount(course.modules.length, ["module", "modules"])} · {formatCount(lessonCount, ["lesson", "lessons"])} · {course.durationHours} hours of learning
              </p>
              {course.modules.length > 0 ? (
                <div className="mt-5 divide-y divide-line-soft overflow-hidden rounded-card bg-surface shadow-card">
                  {course.modules.map((courseModule, index) => (
                    <details className="group" key={courseModule.id} open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                        <span className="flex items-center gap-4">
                          <span className="text-sm font-semibold text-brand">{String(index + 1).padStart(2, "0")}</span>
                          <span className="font-semibold text-foreground">{courseModule.title}</span>
                        </span>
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

            {course.instructor && (
              <section aria-labelledby="instructor-heading" className="scroll-mt-6">
                <h2 id="instructor-heading" className="font-display text-3xl text-foreground">Meet your guide</h2>
                <div className="mt-5 flex flex-col gap-5 rounded-card bg-surface p-6 shadow-card sm:flex-row sm:items-center">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-full bg-brand-soft">
                    {course.instructor.photoUrl ? (
                      <Image alt="" className="object-cover" fill sizes="96px" src={course.instructor.photoUrl} unoptimized={/^https?:/.test(course.instructor.photoUrl)} />
                    ) : (
                      <ImagePlaceholder category="people" seed={course.instructor.fullName} />
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-lg font-semibold text-foreground">{course.instructor.fullName}</p>
                    {course.instructor.bio && <p className="text-sm leading-normal text-muted-strong">{course.instructor.bio}</p>}
                  </div>
                </div>
              </section>
            )}
          </article>

          <ReviewsSection courseId={courseId} user={currentUser} enrolled={Boolean(existingEnrollment)} canReview={canReview} firstLessonHref={firstLessonId ? `/courses/${course.id}/lessons/${firstLessonId}` : null} page={Number(query.reviewsPage)} status={query.review} />
        </div>

        <aside className="lg:sticky lg:top-28">
          <Panel as="div" className="p-5 shadow-float">
            <ViewTransition name={`course-cover-${course.id}`} share="morph" default="none">
            <div className="relative mb-5 h-[175px] overflow-hidden rounded-[12px] bg-brand-soft">
              {course.imageUrl ? (
                <Image alt="" className="object-cover" fill sizes="340px" src={course.imageUrl} unoptimized={/^https?:/.test(course.imageUrl)} />
              ) : (
                <ImagePlaceholder category={`${categoryName} ${course.title}`} seed={course.id} />
              )}
              <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-surface text-brand shadow-card">
                  <Play className="size-5 fill-current" />
                </span>
              </span>
            </div>
            </ViewTransition>
            <p className="flex items-baseline gap-3">
              <span className="text-4xl leading-none text-foreground"><PriceTag {...priceProps} /></span>
              {course.price > 0 && <span className="text-xs text-muted">One payment. A lifetime of learning.</span>}
            </p>
            <div className="mt-5">
              <CourseEnrollCta
                courseId={course.id}
                price={course.price}
                isLoggedIn={Boolean(currentUser)}
                isEnrolled={Boolean(existingEnrollment)}
                firstLessonId={firstLessonId}
              />
            </div>
            <ul className="mt-6 flex flex-col gap-3.5 text-[13px] text-muted-strong">
              {[
                [Video, `${course.durationHours} hours of expert-led learning`],
                [Layers, `${formatCount(course.modules.length, ["module", "modules"])} · ${formatCount(lessonCount, ["lesson", "lessons"])}`],
                [CalendarDays, `${COURSE_LEVEL_LABELS[course.level]} level · learn at your own pace`],
                [Award, "Verified digital certificate"],
                [InfinityIcon, "Lifetime access, on any device"],
              ].map(([Icon, text]) => {
                const I = Icon as typeof Video;
                return (
                  <li key={text as string} className="flex items-center gap-3">
                    <I aria-hidden="true" className="size-[18px] shrink-0 text-brand" />
                    {text as string}
                  </li>
                );
              })}
            </ul>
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

      {/* Липка нижня панель покупки для телефонів і планшетів (< 1024 px) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-float lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xl font-semibold leading-none text-foreground">
              <PriceTag {...priceProps} />
            </span>
          </div>
          <div className="shrink-0">
            <CourseEnrollCta
              courseId={course.id}
              price={course.price}
              isLoggedIn={Boolean(currentUser)}
              isEnrolled={Boolean(existingEnrollment)}
              firstLessonId={firstLessonId}
              size="md"
              fullWidth={false}
            />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
