import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/page";
import { Pagination } from "@/components/ui/pagination";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { prisma } from "@/lib/prisma";
import { calculateAverageRating } from "@/lib/reviews";
import { paginate } from "@/lib/pagination";
import { buttonClassName } from "@/lib/ui-variants";
import { saveReview } from "./review-actions";

const REVIEW_ERRORS: Record<string, string> = {
  invalid: "Choose a rating from 1 to 5 and write up to 2,000 characters.",
  forbidden: "Only students enrolled in the course can leave a review.",
  no_progress: "Complete at least one lesson of the course before leaving a review.",
  rate_limited: "Too many attempts to save a review. Please try again later.",
};

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating / 2);
  return (
    <span className="text-sm leading-none text-star">
      <span aria-hidden="true">{"★".repeat(filled)}<span className="text-line-strong">{"★".repeat(5 - filled)}</span></span>
      <span className="sr-only">{`Rated ${(rating / 2).toFixed(1)} out of 5`}</span>
    </span>
  );
}

export async function ReviewsSection({ courseId, user, enrolled, canReview, firstLessonHref, page, status }: {
  courseId: string; user: { id: string; role: string } | null; enrolled: boolean; canReview: boolean;
  firstLessonHref: string | null; page: number; status?: string;
}) {
  const reviews = await (async () => {
    try { return await prisma.review.findMany({ where: { courseId }, include: { user: { select: { firstName: true, lastName: true } } }, orderBy: [{ createdAt: "desc" }, { id: "asc" }] }); }
    catch { return null; }
  })();
  if (!reviews) {
    return (
      <section id="reviews" className="mt-12">
        <h2 className="font-display text-3xl text-foreground">Reviews</h2>
        <EmptyState className="mt-5" title="Reviews are temporarily unavailable." />
      </section>
    );
  }
  const result = paginate(reviews, page, 5);
  const own = reviews.find(review => review.userId === user?.id);
  const average = calculateAverageRating(reviews.map(r => r.rating)) / 2;
  const loginHref = `/login?callbackUrl=${encodeURIComponent(`/courses/${courseId}`)}`;
  return (
    <section id="reviews" className="mt-12 flex flex-col gap-6" aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="reviews-heading" className="font-display text-3xl text-foreground">Reviews</h2>
        <p className="text-sm text-muted">
          Average rating: <strong className="font-semibold text-foreground">{average.toFixed(1)} / 5</strong> · Reviews:{" "}
          <strong className="font-semibold text-foreground">{reviews.length}</strong>
        </p>
      </div>
      {status === "saved" && <Alert tone="success">Review saved.</Alert>}
      {status && status !== "saved" && (
        <Alert tone="danger">{REVIEW_ERRORS[status] ?? "We could not save your review. Please try again later."}</Alert>
      )}
      {!user ? (
        <Link className={`${buttonClassName({ variant: "secondary" })} w-fit`} href={loginHref}>Log in to leave a review</Link>
      ) : !enrolled ? (
        <p className="text-sm text-muted">Enroll in the course to leave a review.</p>
      ) : user.role !== "STUDENT" ? (
        <p className="text-sm text-muted">Reviews are left by students of the course.</p>
      ) : !canReview ? (
        <p className="text-sm text-muted">
          You can leave a review after completing at least one lesson.
          {firstLessonHref && (
            <>
              {" "}
              <Link className="font-semibold text-foreground underline underline-offset-4" href={firstLessonHref}>Start learning</Link>
            </>
          )}
        </p>
      ) : (
        <Panel as="div" className="p-5">
          <form action={saveReview} className="grid max-w-xl gap-4">
            <input type="hidden" name="courseId" value={courseId} />
            <label className="grid gap-1.5">
              <span className={FIELD_LABEL_CLASS}>Rating</span>
              <select required name="rating" className={FIELD_CONTROL_CLASS} defaultValue={own ? String(Math.round(own.rating / 2)) : ""}>
                <option value="" disabled>Choose a rating</option>
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} / 5</option>)}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className={FIELD_LABEL_CLASS}>Your review (up to 2,000 characters)</span>
              <textarea className={FIELD_CONTROL_CLASS} name="text" rows={4} maxLength={2000} defaultValue={own?.text ?? ""} />
            </label>
            <button className={`${buttonClassName()} justify-self-start`} type="submit">{own ? "Update review" : "Leave a review"}</button>
          </form>
        </Panel>
      )}
      {reviews.length === 0 ? (
        <EmptyState title="There are no reviews yet. Share your experience." />
      ) : (
        <ul className="grid gap-4">
          {result.items.map(review => (
            <li key={review.id} className="rounded-card bg-surface p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">
                  {review.user.firstName} {review.user.lastName} · {(review.rating / 2).toFixed(1)} / 5
                </p>
                <Stars rating={review.rating} />
              </div>
              <time className="text-xs text-muted" dateTime={review.createdAt.toISOString()}>{review.createdAt.toLocaleDateString("en-GB", { dateStyle: "long" })}</time>
              {review.text && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-muted-strong">{review.text}</p>}
            </li>
          ))}
        </ul>
      )}
      <Pagination
        buildHref={(next) => `?reviewsPage=${next}#reviews`}
        label="Review pages"
        page={result.page}
        totalPages={result.totalPages}
        className="mt-2 justify-center"
      />
    </section>
  );
}
