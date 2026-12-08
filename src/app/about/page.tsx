import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { buttonClassName } from "@/lib/ui-variants";

export const metadata = {
  title: "Our story",
  description: "How Aster helps curious learners build practical skills at their own pace.",
};

const PILLARS = [
  {
    icon: Compass,
    title: "Guided, structured paths",
    description:
      "Every course is organized into clear modules with focused lessons and short module tests so you always know what comes next.",
  },
  {
    icon: BookOpen,
    title: "Learn at your own pace",
    description:
      "Pick up where you left off whenever you have time. Your progress, completed lessons, and test results stay saved in your learning space.",
  },
  {
    icon: Sparkles,
    title: "Milestones worth celebrating",
    description:
      "Completing a course issues a verifiable digital certificate with a unique number you can view and share anytime.",
  },
];

export default function AboutPage() {
  return (
    <PageShell width="reading">
      <Breadcrumbs items={[{ label: "Our story" }]} />
      <PageHeading
        eyebrow="Our story"
        title="A space for curious minds."
        description="Aster is an online learning platform built around clarity, steady progress, and practical skills."
      />

      <div className="flex flex-col gap-6">
        <Panel className="space-y-4 p-6 sm:p-8">
          <h2 className="font-display text-2xl text-foreground">Why we built Aster</h2>
          <p className="text-base leading-7 text-muted-strong">
            Learning something new works best when the path ahead feels calm and approachable. Instead of overwhelming
            you with cluttered dashboards or endless playlists, Aster focuses on clear course syllabi, hands-on
            checkpoints, and a personal workspace that keeps your momentum going.
          </p>
          <p className="text-base leading-7 text-muted-strong">
            Whether you are exploring a free introductory course or diving deeper into a specialized topic, every
            course follows the same thoughtful rhythm: learn a concept, check your understanding, and move forward with
            confidence.
          </p>
        </Panel>

        <div className="grid gap-4 sm:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, description }) => (
            <Panel key={title} className="flex flex-col gap-3 p-5">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-[12px] bg-brand-soft text-brand"
              >
                <Icon className="size-5" />
              </span>
              <h3 className="font-display text-lg text-foreground">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{description}</p>
            </Panel>
          ))}
        </div>

        <Panel className="flex flex-col items-start justify-between gap-4 bg-brand-soft p-6 shadow-none sm:flex-row sm:items-center sm:p-7">
          <div className="space-y-1">
            <h2 className="font-display text-2xl text-foreground">Ready to start learning?</h2>
            <p className="text-sm text-muted-strong">Browse the catalog and find a course that fits your goals.</p>
          </div>
          <Link href="/catalog" className={`${buttonClassName({ size: "lg" })} shrink-0`}>
            Explore courses
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Panel>
      </div>
    </PageShell>
  );
}
