import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { ChangePasswordForm, ProfileForm } from "./profile-forms";
import { Alert } from "@/components/ui/alert";
import { Panel } from "@/components/ui/page";

// Профіль і налаштування — Епік 2: перегляд/редагування даних, зміна пароля.
// Email змінити не можна (він є логіном).
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();

  // Беремо свіжі дані з БД (у JWT-сесії ім'я могло застаріти); без БД — дані з сесії.
  let profile = {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email ?? "",
    avatarUrl: null as string | null,
  };
  let loaded = true;
  try {
    const stored = await prisma.user.findUnique({
      where: { id: user.id },
      select: { firstName: true, lastName: true, email: true, avatarUrl: true },
    });
    if (stored) {
      profile = stored;
    }
  } catch (error) {
    console.error("[profile] Failed to load the profile:", error);
    loaded = false;
  }

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col gap-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">Make yourself at home</p>
        <h1 className="font-display text-[32px] leading-[1.15] text-brand sm:text-[42px] sm:leading-[1.18]">
          Profile &amp; settings
        </h1>
        <p className="text-sm text-muted">Your details, your security, your learning journey.</p>
      </header>

      <nav aria-label="Profile sections" className="inline-flex w-fit gap-1 rounded-full bg-surface p-1.5 text-sm shadow-card sm:flex sm:w-full">
        <a href="#personal-details" className="rounded-full bg-brand-soft px-4 py-2.5 font-semibold text-brand sm:px-[18px]">
          Personal details
        </a>
        <a href="#password-security" className="rounded-full px-4 py-2.5 text-muted hover:text-brand sm:px-[18px]">
          Password &amp; security
        </a>
      </nav>

      {!loaded && (
        <Alert tone="warning">
          We could not load your profile. Showing the details from your current session.
        </Alert>
      )}

      <section id="personal-details" className="scroll-mt-6">
        <Panel as="div" className="p-6 sm:p-8">
          <h2 className="font-display text-2xl leading-[1.18] text-foreground sm:text-[28px]">A little about you</h2>
          <ProfileForm
            firstName={profile.firstName}
            lastName={profile.lastName}
            email={profile.email}
            avatarUrl={profile.avatarUrl}
          />
        </Panel>
      </section>

      <section id="password-security" className="scroll-mt-6">
        <Panel as="div" className="p-6 sm:p-8">
          <h2 className="font-display text-2xl leading-[1.18] text-foreground sm:text-[28px]">Keep your account safe</h2>
          <p className="mt-2 text-[13px] text-muted">Choose a strong password you don’t use elsewhere.</p>
          <ChangePasswordForm />
        </Panel>
      </section>
    </div>
  );
}
