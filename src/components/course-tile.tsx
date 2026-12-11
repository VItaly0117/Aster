import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { effectivePrice } from "@/lib/catalog";
import { ImagePlaceholder } from "./image-placeholder";
import type { CourseFilterInput } from "@/lib/catalog";
import type { HomeCourse } from "@/lib/home-data";

function formatMoney(amount: number): string {
  return `${amount.toLocaleString("en-US")} UAH`;
}

function formatHours(hours: number): string {
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

// Морф у сторінку курсу. Ім'я переходу має бути унікальним на сторінці: якщо курс показано
// двічі (кілька добірок на головній), морф вмикаємо лише першій картці, інакше React скасує перехід.
function Morph({ name, enabled, children }: { name: string; enabled: boolean; children: ReactNode }) {
  if (!enabled) return children;
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

// Картка курсу з макета «Aster · Home». Увесь блок клікабельний через розтягнуте посилання на заголовку,
// тож для скрінрідера це одне посилання з назвою курсу.
export function CourseTile({
  course,
  headingLevel: Heading = "h3",
  morph = true,
}: {
  course: HomeCourse;
  headingLevel?: "h2" | "h3";
  morph?: boolean;
}) {
  const cover = course.imageUrl?.trim() || null;
  const actualPrice = effectivePrice(course);
  const isFree = actualPrice === 0;
  const hasRating = course.ratingCount > 0;

  return (
    <article data-reveal data-glow className="glow relative flex min-w-0 flex-col gap-3.5 rounded-card bg-surface p-3 shadow-card transition duration-300 focus-within:shadow-float hover:-translate-y-1 hover:shadow-float">
      {/* Спільні імена з app/courses/[courseId]/page.tsx: обкладинка й назва «перетікають» у сторінку курсу. */}
      <Morph name={`course-cover-${course.id}`} enabled={morph}>
      <div className="relative h-[185px] overflow-hidden rounded-[12px] bg-brand-soft">
        {cover ? (
          <Image
            src={cover}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
            unoptimized={/^https?:/.test(cover)}
          />
        ) : (
          <ImagePlaceholder category={`${course.categoryName} ${course.title}`} seed={course.id} />
        )}
        {hasRating && (
          <span className="absolute right-3 top-3 flex items-center gap-[5px] rounded-full bg-surface px-2.5 py-1.5 text-xs">
            <span aria-hidden="true" className="text-star">★</span>
            <span className="font-semibold text-foreground">
              {(course.ratingAvg / 2).toFixed(1)}
              <span className="sr-only"> out of 5</span>
            </span>
          </span>
        )}
      </div>
      </Morph>
      <div className="flex flex-col gap-[9px] px-2 pb-2">
        {course.categoryName && (
          <span className="w-fit rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-semibold leading-none text-brand">
            {course.categoryName}
          </span>
        )}
        <Morph name={`course-title-${course.id}`} enabled={morph}>
        <Heading className="min-h-14 font-display text-[23px] leading-[1.2] text-foreground">
          <Link href={`/courses/${course.id}`} className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-brand">
            {course.title}
          </Link>
        </Heading>
        </Morph>
        {course.instructorName && <p className="text-[13px] text-muted">{course.instructorName}</p>}
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted">{formatHours(course.durationHours)}</p>
          <p className={`text-lg font-semibold ${isFree ? "text-success" : "text-brand"}`}>
            {isFree ? (
              "Free"
            ) : (
              <>
                {actualPrice < course.price && (
                  <s className="mr-2 text-sm font-normal text-muted">{formatMoney(course.price)}</s>
                )}
                {formatMoney(actualPrice)}
              </>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}

/** Перетворює рядок каталогу (CourseFilterInput) на дані картки; так само вигляд мають курси на головній. */
export function toTileCourse(course: CourseFilterInput): HomeCourse {
  return {
    id: course.id,
    title: course.title,
    imageUrl: course.imageUrl ?? null,
    categoryName: course.categoryName,
    instructorName: course.instructorName,
    durationHours: course.durationHours,
    price: course.price,
    discountPrice: course.discountPrice ?? null,
    ratingAvg: course.ratingAvg,
    ratingCount: course.ratingCount ?? 0,
  };
}
