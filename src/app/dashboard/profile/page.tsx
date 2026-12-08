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
    <div className="flex max-w-3xl flex-col">
      <header className="mb-8 flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">Settings</p>
        <h1 className="font-display text-4xl leading-[1.1] text-brand sm:text-5xl">Profile &amp; settings</h1>
        <p className="text-sm text-muted">{profile.email}</p>
      </header>
      {!loaded && (
        <Alert tone="warning" className="mb-6">
          We could not load your profile. Showing the details from your current session.
        </Alert>
      )}

      <Panel className="mb-8 p-6 lg:p-8">
        <h2 className="font-display text-2xl text-foreground">Personal details</h2>
        <ProfileForm firstName={profile.firstName} lastName={profile.lastName} avatarUrl={profile.avatarUrl} />
      </Panel>

      <Panel className="p-6 lg:p-8">
        <h2 className="font-display text-2xl text-foreground">Change password</h2>
        <ChangePasswordForm />
      </Panel>
    </div>
  );
}
