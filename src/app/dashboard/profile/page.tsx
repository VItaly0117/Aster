import Link from "next/link";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { ChangePasswordForm, ProfileForm } from "./profile-forms";
import { alertClassName, cx } from "@/lib/ui-variants";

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
    console.error("[profile] Не вдалося завантажити профіль:", error);
    loaded = false;
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <p className="text-sm">
        <Link className="text-brand underline" href="/dashboard">
          ← До кабінету
        </Link>
      </p>
      <h1 className="mt-4 text-2xl font-semibold">Профіль</h1>
      {!loaded && (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          Не вдалося завантажити дані профілю. Показано дані з поточної сесії.
        </p>
      )}

      <div className="mt-6 flex items-center gap-4">
        {profile.avatarUrl ? (
          // Довільний зовнішній URL, який вказав користувач, — next/image потребував би переліку доменів.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div
            aria-hidden
            className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-200 text-xl font-semibold"
          >
            {profile.firstName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="text-sm">
          <p className="font-medium">
            {profile.firstName} {profile.lastName}
          </p>
          <p className="text-muted">{profile.email}</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Особисті дані</h2>
        <ProfileForm firstName={profile.firstName} lastName={profile.lastName} avatarUrl={profile.avatarUrl} />
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Зміна пароля</h2>
        <ChangePasswordForm />
      </section>
    </main>
  );
}
