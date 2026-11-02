export const metadata = { title: "New password", description: "Set a new password for your account." };
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { ResetPasswordForm } from "./reset-password-form";

// Встановлення нового пароля за посиланням з /forgot-password — Епік 1.
// Дійсність токена перевіряє API (/api/password-reset/confirm) під час відправки форми.
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  const tokenValue = Array.isArray(token) ? token[0] : token;

  return (
    <AuthShell title="New password" description="Choose a strong password you have not used before.">
      {tokenValue ? (
        <ResetPasswordForm token={tokenValue} />
      ) : (
        <p className="mt-5 text-sm text-danger">
          This link is incomplete: the token is missing.{" "}
          <Link className="font-semibold text-brand hover:text-brand-strong" href="/forgot-password">
            Request a new link
          </Link>
          .
        </p>
      )}
    </AuthShell>
  );
}
