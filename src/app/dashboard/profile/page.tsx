import Link from "next/link";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { ChangePasswordForm, ProfileForm } from "./profile-forms";
import { Alert } from "@/components/ui/alert";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { buttonClassName } from "@/lib/ui-variants";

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
    <PageShell width="reading">
      <PageHeading
        eyebrow="Settings"
        title="Profile"
        actions={
          <Link className={buttonClassName({ variant: "secondary" })} href="/dashboard">
            ← Back to dashboard
          </Link>
        }
      />
      {!loaded && (
        <Alert tone="warning" className="mb-6">
          We could not load your profile. Showing the details from your current session.
        </Alert>
      )}

      <Panel as="div" className="mb-8 flex items-center gap-5 p-6">
        {profile.avatarUrl ? (
          // Довільний зовнішній URL, який вказав користувач, — next/image потребував би переліку доменів.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatarUrl} alt="" className="size-16 rounded-full object-cover" />
        ) : (
          <div
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-brand-soft font-display text-2xl text-brand"
          >
            {profile.firstName.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <p className="font-display text-2xl leading-tight text-foreground">
            {profile.firstName} {profile.lastName}
          </p>
          <p className="text-sm text-muted">{profile.email}</p>
        </div>
      </Panel>

      <Panel className="mb-8 p-6 lg:p-8">
        <h2 className="font-display text-2xl text-foreground">Personal details</h2>
        <ProfileForm firstName={profile.firstName} lastName={profile.lastName} avatarUrl={profile.avatarUrl} />
      </Panel>

      <Panel className="p-6 lg:p-8">
        <h2 className="font-display text-2xl text-foreground">Change password</h2>
        <ChangePasswordForm />
      </Panel>
    </PageShell>
  );
}
