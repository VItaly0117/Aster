import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { calculateAverageRating } from "@/lib/reviews";
import { paginate } from "@/lib/pagination";
import { saveReview } from "./review-actions";

export async function ReviewsSection({ courseId, user, enrolled, page, status }: {
  courseId: string; user: { id: string; role: string } | null; enrolled: boolean; page: number; status?: string;
}) {
  const reviews = await (async () => {
    try { return await prisma.review.findMany({ where: { courseId }, include: { user: { select: { firstName: true, lastName: true } } }, orderBy: [{ createdAt: "desc" }, { id: "asc" }] }); }
    catch { return null; }
  })();
  if (!reviews) return <section id="reviews" className="mt-10"><h2 className="text-2xl font-semibold">Reviews</h2><p>Reviews are temporarily unavailable.</p></section>;
  const result = paginate(reviews, page, 5);
  const own = reviews.find(review => review.userId === user?.id);
  return <section id="reviews" className="mt-10">
    <h2 className="text-2xl font-semibold">Reviews</h2>
    <p className="my-3">Average rating: {(calculateAverageRating(reviews.map(r => r.rating)) / 2).toFixed(1)} / 5 · Reviews: {reviews.length}</p>
    {status === "saved" && <p role="status">Review saved.</p>}
    {status && status !== "saved" && <p role="alert">{status === "invalid" ? "Choose a rating from 1 to 5 and write up to 2,000 characters." : status === "forbidden" ? "Only students enrolled in the course can leave a review." : status === "rate_limited" ? "Too many attempts to save a review. Please try again later." : "We could not save your review. Please try again later."}</p>}
    {!user ? <Link className="underline" href={`/login?callbackUrl=${encodeURIComponent(`/courses/${courseId}`)}`}>Log in to leave a review</Link>
      : !enrolled ? <p>Enroll in the course</p>
      : user.role !== "STUDENT" ? <p>Reviews are left by students of the course.</p>
      : <form action={saveReview} className="my-6 grid max-w-xl gap-3">
        <input type="hidden" name="courseId" value={courseId} />
        <label className="grid gap-1">Rating<select required name="rating" className="rounded-control border p-2" defaultValue={own ? String(Math.round(own.rating / 2)) : ""}><option value="" disabled>Choose a rating</option>{[1,2,3,4,5].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></label>
        <label className="grid gap-1">Your review (up to 2,000 characters)<textarea className="rounded-control border p-2" name="text" rows={4} maxLength={2000} defaultValue={own?.text ?? ""} /></label>
        <button className="justify-self-start rounded-control bg-brand-strong px-4 py-2 text-white">{own ? "Update review" : "Leave a review"}</button>
      </form>}
    {reviews.length === 0 ? <p className="mt-4">There are no reviews yet. Share your experience.</p> : <ul className="mt-6 space-y-4">{result.items.map(review => <li key={review.id} className="rounded-control border p-4">
      <p className="font-semibold">{review.user.firstName} {review.user.lastName} · {(review.rating / 2).toFixed(1)} / 5</p>
      <time dateTime={review.createdAt.toISOString()}>{review.createdAt.toLocaleDateString("en-GB")}</time><p className="mt-2 whitespace-pre-wrap break-words">{review.text}</p>
    </li>)}</ul>}
    {result.totalPages > 1 && <nav aria-label="Review pages" className="mt-4 flex gap-4">{result.hasPrev && <Link className="underline" href={`?reviewsPage=${result.page - 1}#reviews`}>Previous</Link>}<span>{result.page} / {result.totalPages}</span>{result.hasNext && <Link className="underline" href={`?reviewsPage=${result.page + 1}#reviews`}>Next</Link>}</nav>}
  </section>;
}
