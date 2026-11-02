export const metadata = { title: "Log In", description: "Log in to continue learning." };
import Link from "next/link";
import { safeCallbackUrl } from "@/lib/access-control";
import { LoginForm } from "./login-form";
import { alertClassName, cx } from "@/lib/ui-variants";

// Вхід — Епік 1 (docs/07-task-backlog.md). Авторизованих користувачів src/proxy.ts
// сюди не пускає — одразу веде в /dashboard.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  const passwordWasReset = params.reset === "1";

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Log In</h1>
      {passwordWasReset && (
        <p className={cx(alertClassName("success"), "mt-4")}>
          Password changed. Log in with your new password.
        </p>
      )}
      <LoginForm callbackUrl={callbackUrl} />
      <div className="mt-6 space-y-2 text-sm">
        <p>
          <Link className="text-brand underline" href="/forgot-password">
            Forgot your password?
          </Link>
        </p>
        <p>
          Don’t have an account?{" "}
          <Link className="text-brand underline" href="/register">
            Sign Up
          </Link>
        </p>
      </div>
    </main>
  );
}
