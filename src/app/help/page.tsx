import Link from "next/link";
import { ChevronDown, LifeBuoy } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { buttonClassName } from "@/lib/ui-variants";

export const metadata = {
  title: "Help center",
  description: "Frequently asked questions and support information for Aster learners.",
};

const FAQS = [
  {
    question: "How do I enroll in a course?",
    answer:
      "Open any course page from the catalog and click Enroll in course. Free courses enroll you immediately once you are signed in; paid courses guide you through the demo checkout step.",
  },
  {
    question: "How do digital certificates work?",
    answer:
      "When you complete every lesson in a course, your enrollment is marked as completed and a digital certificate is issued automatically. You can view and share it from your dashboard or via its public certificate link.",
  },
  {
    question: "Can I learn at my own pace?",
    answer:
      "Yes. Once enrolled, you can start any lesson and return whenever you like. Your dashboard keeps track of completed lessons and highlights the next lesson in your active courses.",
  },
  {
    question: "How do module tests work?",
    answer:
      "Modules can include a short test to check your understanding. You receive immediate feedback on your score and can review your answers or try again if you want more practice.",
  },
  {
    question: "How do I update my profile name or password?",
    answer:
      "Sign in and open Profile & settings from the account menu or dashboard sidebar. You can update your first name, last name, avatar link, and password there.",
  },
];

export default function HelpPage() {
  return (
    <PageShell width="reading">
      <Breadcrumbs items={[{ label: "Help center" }]} />
      <PageHeading
        eyebrow="Help center"
        title="Questions along the way?"
        description="Find quick answers about enrolling, learning at your own pace, and managing your account."
      />

      <div className="flex flex-col gap-8">
        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="font-display text-2xl text-foreground">
            Frequently asked questions
          </h2>
          <div className="mt-4 divide-y divide-line-soft overflow-hidden rounded-card bg-surface shadow-card">
            {FAQS.map((item, index) => (
              <details key={item.question} className="group" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="border-t border-line-soft px-6 py-4 text-sm leading-relaxed text-muted-strong">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <Panel className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-soft text-brand"
            >
              <LifeBuoy className="size-5" />
            </span>
            <div className="space-y-1">
              <h2 className="font-display text-xl text-foreground">Still need a hand?</h2>
              <p className="text-sm text-muted">
                Check your learning dashboard for course progress and certificates, or browse our blog for study guides.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/dashboard" className={buttonClassName({ variant: "secondary" })}>
              My learning
            </Link>
            <Link href="/blog" className={buttonClassName()}>
              Read blog
            </Link>
          </div>
        </Panel>
      </div>
    </PageShell>
  );
}
