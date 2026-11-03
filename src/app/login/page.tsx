export const metadata = { title: "Log In", description: "Log in to continue learning." };
import Link from "next/link";
import { safeCallbackUrl } from "@/lib/access-control";
import { LoginForm } from "./login-form";
import { AuthShell } from "@/components/auth-shell";
import { alertClassName, cx } from "@/lib/ui-variants";

// Вхід — Епік 1 (docs/07-task-backlog.md). Авторизованих користувачів src/proxy.ts
// сюди не пускає — одразу веде в /dashboard.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  const passwordWasReset = params.reset === "1";

  return (
    <AuthShell
      title="Log In"
      description="Welcome back. Pick up your courses where you left off."
      footer={
        <>
          <p>
            <Link className="font-semibold text-brand hover:text-brand-strong" href="/forgot-password">
              Forgot your password?
            </Link>
          </p>
          <p>
            Don’t have an account?{" "}
            <Link className="font-semibold text-brand hover:text-brand-strong" href="/register">
              Sign Up
            </Link>
          </p>
        </>
      }
    >
      {passwordWasReset && (
        <p className={cx(alertClassName("success"), "mt-5")}>Password changed. Log in with your new password.</p>
      )}
      <LoginForm callbackUrl={callbackUrl} />
    </AuthShell>
  );
}
