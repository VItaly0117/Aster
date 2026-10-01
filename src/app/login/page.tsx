export const metadata = { title: "Вхід", description: "Увійдіть, щоб продовжити навчання." };
import Link from "next/link";
import { safeCallbackUrl } from "@/lib/access-control";
import { LoginForm } from "./login-form";

// Вхід — Епік 1 (docs/07-task-backlog.md). Авторизованих користувачів src/proxy.ts
// сюди не пускає — одразу веде в /dashboard.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  const passwordWasReset = params.reset === "1";

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Увійти</h1>
      {passwordWasReset && (
        <p className="mt-4 rounded bg-green-50 px-3 py-2 text-sm text-green-700">
          Пароль змінено. Увійдіть з новим паролем.
        </p>
      )}
      <LoginForm callbackUrl={callbackUrl} />
      <div className="mt-6 space-y-2 text-sm">
        <p>
          <Link className="text-blue-600 underline" href="/forgot-password">
            Забули пароль?
          </Link>
        </p>
        <p>
          Немає акаунта?{" "}
          <Link className="text-blue-600 underline" href="/register">
            Зареєструватися
          </Link>
        </p>
      </div>
    </main>
  );
}
