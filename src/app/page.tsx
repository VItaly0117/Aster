import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChevronDown,
  CircleCheck,
  CodeXml,
  PenTool,
  Search,
  Sparkles,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { auth } from "@/auth";
import { CourseTile } from "@/components/course-tile";
import { categoryCatalogHref } from "@/lib/category-links";
import {
  getFeaturedReviews,
  getHomeCategories,
  getHomeCourses,
  getHomeStats,
  type HomeCourse,
} from "@/lib/home-data";
import { CountUp } from "@/components/count-up";
import { HeroParallax } from "@/components/hero-parallax";
import { firstOccurrences } from "@/lib/first-occurrences";
import { SITE_NAME } from "@/lib/site-config";
import { buttonClassName } from "@/lib/ui-variants";

export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: `${SITE_NAME} — online courses for curious minds` },
  description: "Find a course, pick a direction and learn at your own pace.",
};

// Макет «Aster · Home · Desktop» (Figma). Дані (курси, відгуки, цифри) беруться з БД, а не з макета:
// вигадані курси, відгуки й показники з макета на сайт не переносяться.

const HERO_TITLE = "Curiosity opens a world of possibility.";
const CONTAINER = "mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-[72px]";
const CHIP_ICONS: LucideIcon[] = [CodeXml, Sparkles, BriefcaseBusiness, PenTool, ChartNoAxesCombined];

const BENEFITS = [
  { title: "Learn from people who do", text: "Expert-led lessons grounded in the real world." },
  { title: "Make it yours", text: "Flexible courses that fit your life, not the other way around." },
  { title: "Leave with something real", text: "Practical projects and certificates to show your growth." },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase leading-normal tracking-wide text-brand">{children}</p>;
}

function Stars({ count }: { count: number }) {
  return (
    <p className="text-sm leading-normal text-star">
      <span aria-hidden="true">{"★".repeat(count)}</span>
      <span className="sr-only">{`Rated ${count} out of 5`}</span>
    </p>
  );
}

function FinderField({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[3px] px-3 py-1.5 lg:px-6">
      <label htmlFor={id} className="text-[11px] leading-normal text-muted">
        {label}
      </label>
      <div className="relative">{children}</div>
    </div>
  );
}

const FINDER_CONTROL = "w-full appearance-none truncate bg-transparent pr-5 text-[13px] leading-normal text-foreground";

function CourseSection({
  eyebrow,
  title,
  courses,
  wide = false,
  morphIds,
}: {
  eyebrow: string;
  title: string;
  courses: HomeCourse[];
  wide?: boolean;
  morphIds: Set<string>;
}) {
  if (courses.length === 0) return null;
  return (
    <section className={`${CONTAINER} flex flex-col gap-6 py-12`}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex flex-col gap-2.5">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="font-display text-3xl leading-[1.18] text-foreground sm:text-[38px]">{title}</h2>
        </div>
        <Link href="/catalog" className="text-[13px] font-semibold text-brand hover:text-brand-strong">
          View all courses
        </Link>
      </div>
      <div className={`grid gap-6 ${wide ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {courses.map((course) => (
          <CourseTile key={course.id} course={course} morph={morphIds.has(`${title}:${course.id}`)} />
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const [session, categories, stats, popular, fresh, free, reviews] = await Promise.all([
    auth(),
    getHomeCategories(),
    getHomeStats(),
    getHomeCourses("popular", 3),
    getHomeCourses("new", 3),
    getHomeCourses("free", 2),
    getFeaturedReviews(3),
  ]);
  // Курс може потрапити в кілька добірок: морф у сторінку курсу отримує лише перша картка.
  const morphIds = firstOccurrences([
    ["A little curiosity. A big next step.", popular],
    ["Fresh ideas, just added.", fresh],
    ["Your first step is on us.", free],
  ]);
  const signedIn = Boolean(session?.user);

  const statItems = stats
    ? [
        { value: stats.learners.toLocaleString("en-US"), label: "curious learners" },
        { value: stats.courses.toLocaleString("en-US"), label: "expert-led courses" },
        { value: stats.certificates.toLocaleString("en-US"), label: "certificates earned" },
        ...(stats.averageRating !== null
          ? [{ value: `${stats.averageRating.toFixed(1)} / 5`, label: "average course rating" }]
          : []),
      ]
    : [];

  return (
    <main className="flex flex-col">
      {/* Hero */}
      <section className={`${CONTAINER} hero-aurora relative isolate flex overflow-x-clip flex-col gap-10 pb-9 pt-10 lg:pt-[60px]`}>
        <div className="flex flex-col items-center gap-10 xl:flex-row xl:gap-16">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-6">
            <span className="hero-rise rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-semibold uppercase leading-none text-brand">
              For the lifelong learner in you
            </span>
            <h1 className="font-display text-[44px] leading-[1.08] text-brand sm:text-6xl xl:text-[66px]">
              {HERO_TITLE.split(" ").map((word, index) => (
                <Fragment key={index}>
                  <span className="word-in inline-block" style={{ animationDelay: `${120 + index * 70}ms` }}>
                    {word}
                  </span>{" "}
                </Fragment>
              ))}
            </h1>
            <p className="hero-rise max-w-[560px] text-lg leading-normal text-muted [animation-delay:520ms]">
              Learn something meaningful. Build skills that stay with you. Expert-led courses, made for your next
              chapter.
            </p>
            <div className="hero-rise flex flex-wrap items-center gap-x-[18px] gap-y-3 [animation-delay:640ms]">
              <Link href="/catalog" className={buttonClassName({ size: "lg" })}>
                Start Exploring
                <ArrowRight className="size-[17px]" aria-hidden="true" />
              </Link>
              <p className="text-[13px] leading-normal text-foreground">
                Learn at your pace.
                <br />
                Grow in your direction.
              </p>
            </div>
            {stats?.averageRating != null && (
              <div className="hero-rise flex items-center gap-3 [animation-delay:760ms]">
                <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <User className="size-5" />
                </span>
                <p className="text-xs leading-normal text-muted">
                  <span aria-hidden="true">★★★★★ </span>
                  <span>{stats.averageRating.toFixed(1)} / 5</span>
                  <br />
                  Loved by a community of curious minds
                </p>
              </div>
            )}
          </div>

          <HeroParallax className="hero-visual relative hidden h-[440px] w-[562px] shrink-0 xl:block">
            <div className="hero-blob parallax-1 absolute -left-2.5 -top-5 h-[470px] w-[600px] rounded-full bg-brand-soft" />
            <div className="parallax-2 absolute left-10 top-0 h-[418px] w-[482px] overflow-hidden rounded-b-panel rounded-t-[180px]">
              <Image src="/images/aster/hero-graduation.jpg" alt="" fill priority sizes="482px" className="object-cover" />
            </div>
            {stats && (
              <div className="float-y parallax-3 absolute left-0 top-[315px] flex items-center gap-3 rounded-card bg-surface p-4 shadow-float">
                <Users className="size-7 text-brand" />
                <div className="flex flex-col gap-0.5">
                  <p className="text-[22px] font-semibold leading-normal text-foreground">
                    {stats.learners.toLocaleString("en-US")} {stats.learners === 1 ? "Student" : "Students"}
                  </p>
                  <p className="text-[11px] leading-normal text-muted">Growing together, every day</p>
                </div>
              </div>
            )}
            <div className="float-y-slow parallax-4 absolute right-0 top-7 flex items-center gap-2 rounded-full bg-surface p-3 shadow-card">
              <CircleCheck className="size-5 text-brand" />
              <p className="text-xs font-semibold leading-normal text-foreground">One step closer. Well done!</p>
            </div>
          </HeroParallax>
        </div>

        {/* Course finder: GET-форма з тими самими параметрами, що й у каталозі (search, category, level, type) */}
        <form
          action="/catalog"
          method="get"
          role="search"
          aria-label="Find a course"
          className="flex flex-col gap-2 rounded-card bg-surface p-3 shadow-float lg:flex-row lg:items-center lg:rounded-full"
        >
          <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
            <FinderField label="Category" id="finder-category">
              <select id="finder-category" name="category" className={FINDER_CONTROL} defaultValue="">
                <option value="">All categories</option>
                {categories.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-3.5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </FinderField>
            <FinderField label="Subject" id="finder-subject">
              <input id="finder-subject" name="search" type="search" placeholder="What interests you?" className={`${FINDER_CONTROL} placeholder:text-foreground`} />
            </FinderField>
            <FinderField label="Level" id="finder-level">
              <select id="finder-level" name="level" className={FINDER_CONTROL} defaultValue="">
                <option value="">Any experience</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-3.5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </FinderField>
            <FinderField label="Price" id="finder-price">
              <select id="finder-price" name="type" className={FINDER_CONTROL} defaultValue="">
                <option value="">Free &amp; paid</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-3.5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </FinderField>
          </div>
          <button type="submit" className={buttonClassName({ size: "lg" })}>
            Find my course
            <Search className="size-[17px]" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* Topics and statistics */}
      <section className={`${CONTAINER} flex flex-col gap-8 py-7`}>
        {categories.length > 0 && (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
            <p className="text-sm font-semibold leading-normal text-foreground">Follow your curiosity</p>
            <ul className="flex flex-wrap gap-2.5">
              {categories.slice(0, 5).map((name, index) => {
                const Icon = CHIP_ICONS[index % CHIP_ICONS.length];
                return (
                  <li key={name}>
                    <Link
                      href={categoryCatalogHref(name)}
                      className="flex items-center gap-2 rounded-full border border-line bg-surface px-[18px] py-[11px] text-[13px] leading-normal text-foreground hover:border-brand hover:text-brand"
                    >
                      <Icon className="size-[17px]" aria-hidden="true" />
                      {name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {statItems.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 lg:grid-cols-4 lg:gap-x-[70px]">
            {statItems.map((item) => (
              <div key={item.label} data-reveal className="flex flex-col-reverse gap-1">
                <dt className="text-xs leading-normal text-muted">{item.label}</dt>
                <dd className="font-display text-[34px] leading-none text-foreground"><CountUp value={item.value} /></dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <CourseSection eyebrow="Popular courses" title="A little curiosity. A big next step." courses={popular} morphIds={morphIds} />

      {/* Learning made personal */}
      <section id="how-it-works" className="scroll-mt-4 bg-brand-soft">
        <div className={`${CONTAINER} flex flex-col items-center gap-10 py-12 lg:flex-row lg:gap-20 lg:py-16`}>
          <div className="relative h-[300px] w-full shrink-0 overflow-hidden rounded-panel sm:h-[400px] lg:w-[530px]">
            <Image src="/images/aster/study-together.jpg" alt="" fill sizes="(min-width: 1024px) 530px, 100vw" className="object-cover" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            <Eyebrow>Small steps. Real possibilities.</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.18] text-foreground lg:text-[42px]">
              A thoughtful way to move forward.
            </h2>
            <ul className="flex flex-col gap-6">
              {BENEFITS.map((benefit) => (
                <li key={benefit.title} data-reveal className="flex gap-3.5">
                  <CircleCheck className="size-[22px] shrink-0 text-brand" aria-hidden="true" />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold leading-normal text-foreground">{benefit.title}</p>
                    <p className="text-[13px] leading-normal text-muted-strong">{benefit.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CourseSection eyebrow="New & noteworthy" title="Fresh ideas, just added." courses={fresh} morphIds={morphIds} />
      <CourseSection eyebrow="Free to explore" title="Your first step is on us." courses={free} wide morphIds={morphIds} />

      {/* Learner stories: реальні відгуки з БД */}
      {reviews.length > 0 && (
        <section id="stories" className={`${CONTAINER} flex scroll-mt-4 flex-col gap-7 py-12`}>
          <Eyebrow>A community of possibility</Eyebrow>
          <h2 className="font-display text-4xl leading-[1.18] text-foreground lg:text-[40px]">
            Different beginnings. Brighter next chapters.
          </h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {reviews.map((review) => (
              <li key={review.id} data-reveal className="flex flex-col gap-5 rounded-card bg-surface p-6 shadow-card">
                <Stars count={review.stars} />
                <blockquote className="font-display text-[22px] leading-[1.4] text-foreground">
                  “{review.text}”
                </blockquote>
                <div className="mt-auto flex flex-col gap-1">
                  <p className="text-sm font-semibold leading-normal text-foreground">{review.authorName}</p>
                  <p className="text-xs leading-normal text-muted">{review.courseTitle}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Next chapter invitation */}
      <section className={`${CONTAINER} py-12 lg:py-[72px]`}>
        <div data-reveal className="flex flex-col items-start gap-8 rounded-panel bg-brand-soft p-8 lg:flex-row lg:items-center lg:p-12">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <h2 className="font-display text-4xl leading-[1.18] text-foreground lg:text-[42px]">
              Your next chapter starts with curiosity.
            </h2>
            <p className="text-sm leading-normal text-muted-strong">
              Join {SITE_NAME} today. Find your people, your pace, and your possibility.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2.5">
            {signedIn ? (
              <Link href="/dashboard" className={buttonClassName({ size: "lg" })}>
                Go to your dashboard
                <ArrowRight className="size-[17px]" aria-hidden="true" />
              </Link>
            ) : (
              <Link href="/register" className={buttonClassName({ size: "lg" })}>
                Sign Up — it’s free
                <ArrowRight className="size-[17px]" aria-hidden="true" />
              </Link>
            )}
            <p className="text-[11px] leading-normal text-muted-strong">No subscription. Just your next step.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
