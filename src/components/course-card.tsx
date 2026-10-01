import Link from "next/link";
import type { CourseFilterInput } from "@/lib/catalog";
import { formatDuration, formatLevel } from "@/lib/format";
import { PriceTag } from "./price-tag";
import { formatCountUk } from "@/lib/plural";

const REVIEW_FORMS: [string, string, string] = ["відгук", "відгуки", "відгуків"];
export function CourseCard({ course }: { course: CourseFilterInput }) {
  return (
            <article className="h-full min-w-0 rounded-lg border border-slate-200 bg-white p-5 text-slate-950">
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
                  <dd>{(course.ratingAvg / 2).toFixed(1)} / 5 ({formatCountUk(course.ratingCount ?? 0, REVIEW_FORMS)})</dd>
                </div>
                <div className="flex justify-between gap-3 font-medium">
                  <dt>Вартість</dt>
                  <dd><PriceTag price={course.price} discountPrice={course.discountPrice} /></dd>
                </div>
              </dl>
            </article>
  );
}
